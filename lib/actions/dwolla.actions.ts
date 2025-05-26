"use server";

import { Client } from "dwolla-v2";

// Define interface for CreateFundingSourceOptions
interface CreateFundingSourceOptions {
  customerId: string;
  fundingSourceName: string;
  plaidToken: string;
  _links?: any; // You may want to define a more specific type for this
}

// Define interface for NewDwollaCustomerParams
interface NewDwollaCustomerParams {
  firstName?: string;
  lastName?: string;
  email?: string;
  type?: 'personal' | 'business' | 'receive-only';
  address1?: string;
  address2?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  dateOfBirth?: string;
  ssn?: string;
  phone?: string;
  businessName?: string;
  businessType?: string;
  businessClassification?: string;
  ein?: string;
  website?: string;
  [key: string]: any; // For any additional fields
}

// Define interface for TransferParams
interface TransferParams {
  sourceFundingSourceUrl: string;
  destinationFundingSourceUrl: string;
  amount: string;
}

// Define interface for AddFundingSourceParams
interface AddFundingSourceParams {
  dwollaCustomerId: string;
  processorToken: string;
  bankName: string;
}

// Define a type for Dwolla API responses
interface DwollaResponse {
  body: any;
  headers: {
    get: (header: string) => string | null;
  };
}

const getEnvironment = (): "production" | "sandbox" => {
  const environment = process.env.DWOLLA_ENV as string;
  switch (environment) {
    case "sandbox":
      return "sandbox";
    case "production":
      return "production";
    default:
      throw new Error(
        "Dwolla environment should either be set to `sandbox` or `production`"
      );
  }
};

const dwollaClient = new Client({
  environment: getEnvironment(),
  key: process.env.DWOLLA_KEY as string,
  secret: process.env.DWOLLA_SECRET as string,
});

// Create a Dwolla Funding Source using a Plaid Processor Token
export const createFundingSource = async (
  options: CreateFundingSourceOptions
): Promise<string | undefined> => {
  try {
    return await dwollaClient
      .post(`customers/${options.customerId}/funding-sources`, {
        name: options.fundingSourceName,
        plaidToken: options.plaidToken,
      })
      .then((res: DwollaResponse) => {
        const location = res.headers.get("location");
        return location === null ? undefined : location;
      });
  } catch (err) {
    console.error("Creating a Funding Source Failed: ", err);
    return undefined;
  }
};

export const createOnDemandAuthorization = async (): Promise<any> => {
  try {
    const onDemandAuthorization: DwollaResponse = await dwollaClient.post(
      "on-demand-authorizations"
    );
    const authLink = onDemandAuthorization.body._links;
    return authLink;
  } catch (err) {
    console.error("Creating an On Demand Authorization Failed: ", err);
    throw err;
  }
};

export const createDwollaCustomer = async (
  newCustomer: NewDwollaCustomerParams
): Promise<string | undefined> => {
  try {
    return await dwollaClient
      .post("customers", newCustomer)
      .then((res: DwollaResponse) => {
        const location = res.headers.get("location");
        return location === null ? undefined : location;
      });
  } catch (err) {
    console.error("Creating a Dwolla Customer Failed: ", err);
    return undefined;
  }
};

export const createTransfer = async ({
  sourceFundingSourceUrl,
  destinationFundingSourceUrl,
  amount,
}: TransferParams): Promise<string | undefined> => {
  try {
    const requestBody = {
      _links: {
        source: {
          href: sourceFundingSourceUrl,
        },
        destination: {
          href: destinationFundingSourceUrl,
        },
      },
      amount: {
        currency: "USD",
        value: amount,
      },
    };
    return await dwollaClient
      .post("transfers", requestBody)
      .then((res: DwollaResponse) => {
        const location = res.headers.get("location");
        return location === null ? undefined : location;
      });
  } catch (err) {
    console.error("Transfer fund failed: ", err);
    return undefined;
  }
};

export const addFundingSource = async ({
  dwollaCustomerId,
  processorToken,
  bankName,
}: AddFundingSourceParams): Promise<string | undefined> => {
  try {
    // create dwolla auth link
    const dwollaAuthLinks = await createOnDemandAuthorization();
    // add funding source to the dwolla customer & get the funding source url
    const fundingSourceOptions: CreateFundingSourceOptions = {
      customerId: dwollaCustomerId,
      fundingSourceName: bankName,
      plaidToken: processorToken,
      _links: dwollaAuthLinks,
    };
    return await createFundingSource(fundingSourceOptions);
  } catch (err) {
    console.error("Transfer fund failed: ", err);
    return undefined;
  }
};
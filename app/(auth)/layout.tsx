// app/(auth)/layout.tsx
import Image from "next/image";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <main className="flex min-h-screen w-full justify-between font-inter">
      <section className="flex flex-1 justify-center items-center flex-col py-10">
        {children}
      </section>
      
      <section className="flex justify-center items-center auth-asset">
        <div>
          <Image 
            src="/icons/auth-image.svg"
            alt="Auth image"
            width={500}
            height={500}
            className="rounded-l-xl object-contain"
          />
        </div>
      </section>
    </main>
  );
}
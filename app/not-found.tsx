import { ButtonLink } from "@/components/ui/Button";
import { BrandMark } from "@/components/brand/Logo";

export default function NotFound() {
  return (
    <section className="flex min-h-[70vh] flex-col items-center justify-center px-5 pt-32 text-center">
      <BrandMark className="w-28 opacity-80" />
      <h1 className="mt-8 text-4xl font-semibold">Page not found</h1>
      <p className="mt-3 text-silver-300">The page you&apos;re looking for doesn&apos;t exist or has moved.</p>
      <ButtonLink href="/" className="mt-8">Back to home</ButtonLink>
    </section>
  );
}

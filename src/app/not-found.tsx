import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { ProductArt } from "@/components/product/product-art";

export default function NotFound() {
  return (
    <section className="bg-paper py-20 sm:py-28">
      <Container className="max-w-2xl text-center">
        <ProductArt
          spec={{ kind: "mini", base: "#F6C1C9", layer: "#FFF1F0", accent: "#C8102E", topping: "cherries", background: "blush" }}
          seed="not-found"
          className="mx-auto aspect-[4/3] w-full max-w-sm rounded-[2rem] shadow-soft"
        />
        <p className="mt-10 text-xs font-bold tracking-[0.28em] text-gold-700 uppercase">Page not found</p>
        <h1 className="mt-4 text-4xl font-medium sm:text-5xl">This slice seems to be missing</h1>
        <p className="mt-4 text-cocoa-600">The page you’re looking for doesn’t exist or may have moved.</p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <ButtonLink href="/">Back to home</ButtonLink>
          <ButtonLink href="/cakes" variant="outline">
            Browse cakes
          </ButtonLink>
        </div>
      </Container>
    </section>
  );
}

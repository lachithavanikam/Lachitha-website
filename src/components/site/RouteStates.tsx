import { Link, useRouter, type ErrorComponentProps } from "@tanstack/react-router";
import { btnOutline, btnPrimary, Container } from "./ui";

export function RouteError({ reset }: ErrorComponentProps) {
  const router = useRouter();
  return (
    <Container className="py-28 text-center">
      <h1 className="text-4xl text-deep">This page didn't load</h1>
      <p className="mt-4 text-muted-foreground">Something went wrong on our side. Please try again.</p>
      <button
        type="button"
        className={`${btnPrimary} mt-8`}
        onClick={() => {
          void router.invalidate();
          reset();
        }}
      >
        Try again
      </button>
    </Container>
  );
}

export function RouteNotFound() {
  return (
    <Container className="py-28 text-center">
      <h1 className="text-4xl text-deep">We couldn't find that page</h1>
      <p className="mt-4 text-muted-foreground">The product or page may have been moved or is no longer offered.</p>
      <Link to="/products" className={`${btnOutline} mt-8`}>
        Browse our products
      </Link>
    </Container>
  );
}

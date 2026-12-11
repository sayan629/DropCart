import Image from "next/image";
import {
  TrendingDown,
  ChartNoAxesCombined,
  BellRing,
} from "lucide-react";
import AddProductForm from "@/components/AddProductForm";
import AuthButton from "@/components/AuthButton";
import { createClient } from "@/utils/supabase/server";
import ProductCard from "@/components/ProductCard";
import { getProducts } from "./actions";

export default async function Home() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const products = user ? await getProducts() : [];

  const FEATURES = [
    {
      icon: TrendingDown,
      title: "Real-Time Price Tracking",
      description:
        "Monitor product prices across online stores and track every price change effortlessly.",
    },
    {
      icon: ChartNoAxesCombined,
      title: "Trusted Price History",
      description:
        "View historical price trends, compare past prices, and make smarter buying decisions.",
    },
    {
      icon: BellRing,
      title: "Instant Price Alerts",
      description:
        "Set your target price and get notified when a product drops to your desired budget.",
    },
  ];

  return (
    <main className="min-h-screen bg-background">
      <header className="sticky top-0 z-10 border-b-2 border-foreground bg-background">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <Image
              src="/logo.png"
              alt="Drop Cart Logo"
              width={600}
              height={200}
              loading="eager"
              className="h-10 w-auto"
            />
          </div>

          {/* Auth Buttons */}
          <AuthButton user={user} />
        </div>
      </header>

      <section className="px-4 pb-16 pt-12 sm:px-6 lg:pt-20">
        <div className="mx-auto max-w-7xl">
          <div className="grid items-center gap-14 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
            <div>
              <h1 className="font-display text-[clamp(3.5rem,10vw,8.5rem)] leading-[0.86] text-foreground">
                Price drops? We&apos;re already on it.
              </h1>

              <p className="mt-6 max-w-md text-lg text-muted-foreground">
                Track your favorite products and get notified when prices
                drop. Never miss a deal again!
              </p>

              {/* Add Products form */}
              <div className="mt-10 max-w-2xl">
                <AddProductForm user={user} />
              </div>
            </div>

            {/* Decorative price tag: swings in, then the price ticks down */}
            <div
              aria-hidden="true"
              className="price-tag-wrap mx-auto w-full max-w-[18rem] lg:justify-self-center"
            >
              <div className="price-tag">
                <p className="price-tag-was text-sm font-medium">
                  Was <span className="line-through">899</span>
                </p>
                <p className="price-ticker font-display text-[7rem] leading-none" />
                <p className="price-tag-note text-sm font-semibold">
                  Target reached. Alert sent.
                </p>
              </div>
            </div>
          </div>

          {/* Features */}
          {products.length === 0 && (
            <div className="receipt mt-20">
              <ul className="divide-y-2 divide-dashed divide-foreground/25 md:grid md:grid-cols-3 md:divide-x-2 md:divide-y-0">
                {FEATURES.map(({ icon: Icon, title, description }) => (
                  <li
                    key={title}
                    className="py-6 first:pt-0 last:pb-0 md:px-8 md:py-1 md:first:pl-0 md:last:pr-0"
                  >
                    <Icon
                      className="mb-4 size-7 text-signal"
                      strokeWidth={2.25}
                    />

                    <h3 className="font-display text-3xl leading-none text-card-foreground">
                      {title}
                    </h3>

                    <p className="mt-3 text-base text-muted-foreground">
                      {description}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </section>

      {user && products.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6">
          <div className="mb-8 flex items-end justify-between border-b-2 border-foreground pb-3">
            <h2 className="font-display text-4xl leading-none text-foreground sm:text-5xl">
              Your Tracked Products
            </h2>

            <span className="text-sm font-medium text-muted-foreground">
              {products.length} {products.length === 1 ? "product" : "products"}
            </span>
          </div>

          <div className="grid items-start gap-6 md:grid-cols-2">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}

      {/* Empty State */}
      {user && products.length === 0 && (
        <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6">
          <div className="flex max-w-2xl items-start gap-5 border-2 border-dashed border-foreground/40 p-8">
            <TrendingDown
              className="size-10 shrink-0 text-signal"
              strokeWidth={2.25}
            />

            <div>
              <h3 className="font-display text-3xl leading-none text-foreground">
                No products yet
              </h3>

              <p className="mt-2 text-muted-foreground">
                Add your first product above to start tracking prices!
              </p>
            </div>
          </div>
        </section>
      )}
    </main>
  );
}
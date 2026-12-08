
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

  const products = user?await getProducts():[];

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
    <main className="min-h-screen bg-linear-to-br from-orange-50 via-white to-orange-50">
      <header className="bg-white/80 backdrop-blur-sm border-b border-gray-200 sticky top-0 z-10">
        <div className="mx-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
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

      <section className="py-20 px-4">
        <div className="max-w-7xl mx-auto text-center">
          <h2 className="text-5xl font-bold text-gray-900 mb-4 tracking-tight">
            Price drops? We're already on it.
          </h2>

          <p className="text-xl text-gray-600 mb-12 max-w-2xl mx-auto">
            Track your favorite products and get notified when prices drop.
            Never miss a deal again!
          </p>

          {/* Add Products form */}
          <AddProductForm user={user} />

          {/* Features */}
          {products.length === 0 && (
            <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto mt-16">
              {FEATURES.map(({ icon: Icon, title, description }) => (
                <div
                  key={title}
                  className="bg-white p-6 rounded-xl border border-gray-200"
                >
                  <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center mb-4 mx-auto">
                    <Icon className="w-6 h-6 text-orange-500" />
                  </div>

                  <h3 className="font-semibold text-gray-900 mb-2">
                    {title}
                  </h3>

                  <p className="text-sm text-gray-600">{description}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {user && products.length > 0 && ( 
        <section className= "max-w-7xl mx-auto px-4 pb-20">
          <div className= "flex items-center justify-between mb-6">

            <h3 className="text-2xl font-bold text-gray-900">
              Your Tracked Products
            </h3>

            <span className="text-sm text-gray-500">
              {products.length} {products.length === 1 ? "product" : "products"}
            </span>
          </div>
          
          <div className="grid gap-6 md:grid-cols-2 items-start">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}

          </div>

        </section>
      )}


      {/* Empty State */}
      {user && products.length === 0 && (
        <section className="max-w-2xl mx-auto px-4 pb-20 text-center">
          <div className="bg-white rounded-xl border-2 border-dashed border-gray-300 p-12">
            <TrendingDown className="w-16 h-16 text-gray-400 mx-auto mb-4" />

            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              No products yet
            </h3>

            <p className="text-gray-600">
              Add your first product above to start tracking prices!
            </p>
          </div>
        </section>
      )}
    </main>
  );
}

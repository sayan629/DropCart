"use client";

import { deleteProduct } from "@/app/actions";
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Card, CardContent, CardFooter, CardHeader } from "./ui/card";
import { Badge } from "./ui/badge";
import {
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Trash2,
  TrendingDown,
} from "lucide-react";
import Link from "next/link";
import { Button } from "./ui/button";
import PriceChart from "./PriceChart";

const ProductCard = ({ product }) => {
  const router = useRouter();

  const [showChart, setShowChart] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    if (!confirm("Remove this product from tracking?")) return;

    try {
      setDeleting(true);

      const result = await deleteProduct(product.id);

      if (result.error) {
        toast.error(result.error);
      } else {
        toast.success(result.message || "Product removed successfully");
        router.refresh();
      }
    } catch (error) {
      toast.error("Failed to remove product");
      console.error("Delete product error:", error);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <Card className="gap-0 rounded-sm border-2 border-foreground bg-card py-0 shadow-[5px_5px_0_var(--foreground)] ring-0 transition-[transform,box-shadow] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[7px_7px_0_var(--foreground)]">
      {/* signal-orange strip, like a shelf label */}
      <div className="h-2 w-full bg-signal" />

      <CardHeader className="pb-3 pt-5">
        <div className="flex gap-4">
          {product.image_url && (
            <img
              src={product.image_url}
              alt={product.name}
              className="h-20 w-20 rounded-sm border-2 border-foreground bg-white object-cover"
            />
          )}

          <div className="min-w-0 flex-1">
            <h3 className="mb-2 line-clamp-2 text-lg font-bold leading-snug text-card-foreground">
              {product.name}
            </h3>

            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span className="font-display text-5xl leading-none text-card-foreground">
                <span className="mr-1.5 text-2xl">{product.currency}</span>
                {product.current_price.toFixed(2)}
              </span>

              <Badge
                variant="secondary"
                className="gap-1 rounded-sm bg-highlight font-semibold text-[#17223b]"
              >
                <TrendingDown className="h-3 w-3" />
                Tracking
              </Badge>
            </div>
          </div>
        </div>
      </CardHeader>

      <CardContent className="pb-5">
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowChart(!showChart)}
            className="gap-1 rounded-sm border-2 border-foreground font-semibold hover:bg-accent"
          >
            {showChart ? (
              <>
                <ChevronUp className="h-4 w-4" />
                Hide Chart
              </>
            ) : (
              <>
                <ChevronDown className="h-4 w-4" />
                Show Chart
              </>
            )}
          </Button>

          <Button
            variant="outline"
            size="sm"
            className="gap-1 rounded-sm border-2 border-foreground font-semibold hover:bg-accent"
            asChild
          >
            <Link
              href={product.url}
              target="_blank"
              rel="noopener noreferrer"
            >
              <ExternalLink className="h-4 w-4" />
              View Product
            </Link>
          </Button>

          <Button
            variant="ghost"
            size="sm"
            onClick={handleDelete}
            disabled={deleting}
            className="gap-1 rounded-sm font-semibold text-destructive hover:bg-destructive/10 hover:text-destructive"
          >
            <Trash2 className="h-4 w-4" />
            {deleting ? "Removing..." : "Remove"}
          </Button>
        </div>
      </CardContent>

      {showChart && (
        <CardFooter className="border-t-2 border-dashed border-foreground/30 pb-5 pt-5">
          <PriceChart productId={product.id} />
        </CardFooter>
      )}
    </Card>
  );
};

export default ProductCard;
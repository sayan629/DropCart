"use client";
import { deleteProduct } from '@/app/actions';
import React, { useState } from 'react'
import { toast } from 'sonner';
import { Card, CardContent, CardFooter, CardHeader } from './ui/card';

const ProductCard = ({ product }) => {
    const [showChart, setShowChart] = useState(false);
    const [deleting, setDeleting] = useState(false);

    const handleDelete = async () => {
        if (!confirm("Remove this product from tracking?")) return;
        
        setDeleting(true);
        const result = await deleteProduct(product.id);

        if (result.error) {
            toast.error(result.error);
        } else {
            toast.success(result.message || "Product removed successfully");
            setUrl("");
        }
        setDeleting(false);
    }

  return (
        <Card className="hover:shadow-lg transition-shadow">
            <CardHeader className={"pb-3"}>
                <div className="flex gap-4">
                    {product.image_url && (
                        <img
                            src={product.image_url}
                            alt={product.name}
                            className="w-20 h-20 object-cover rounded-md border"
                        />
                    )}

                    

                </div>
            </CardHeader>
            <CardContent>
                <p>Card Content</p>
            </CardContent>
            <CardFooter>
                <p>Card Footer</p>
            </CardFooter>
    </Card>
  )
}

export default ProductCard
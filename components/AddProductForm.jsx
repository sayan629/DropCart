"use client";
import React, { useState } from 'react'
import { Input } from './ui/input'
import { Button } from './ui/button';
import AuthModal from './AuthModal';
import { addProduct } from '@/app/actions';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';

const AddProductForm = ({ user }) =>{
    const [url, setUrl] =useState("");
    const [loading, setLoading] = useState(false);
    const [showAuthModal, setShowAuthModal] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if(!user){
            setShowAuthModal(true);
            return;
        }

        setLoading(true);

        const formData = new FormData();
        formData.append("url", url);

        const result = await addProduct(formData);

        if(result.error){
            toast.error(result.error);
        }else{
            toast.success(result.message || "Product tracked successfully");
            setUrl("");
        }
        setLoading(false);
    };

  return (
    <>
  <form onSubmit={handleSubmit} className="w-full max-w-2xl">
    <div className="flex flex-col gap-3 sm:flex-row">
        <Input
        type="url"
        value = {url}
        onChange = {(e) => setUrl(e.target.value)}
        placeholder="Enter product URL"
        className="h-12 rounded-sm border-2 border-foreground bg-card px-4 text-base placeholder:text-muted-foreground focus-visible:border-signal focus-visible:ring-signal/30"
        required
        disabled = {loading}
        />

        <Button
            type="submit"
            disabled={loading}
            className="h-12 rounded-sm border-2 border-foreground bg-signal px-8 text-base font-bold text-[#17223b] shadow-[4px_4px_0_var(--foreground)] transition-[transform,box-shadow] hover:bg-signal active:translate-x-1 active:translate-y-1 active:shadow-none disabled:opacity-70"
            size="lg"
        >
             {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Adding...
              </>
            ) : (
              "Track Price"
            )}
        </Button>
    </div>
  </form>

  {/* Auth Modal */}
    <AuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
    />
</>
  )
}

export default AddProductForm
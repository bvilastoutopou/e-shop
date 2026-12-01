import { useEffect, useMemo, useState } from "react";
import { ItemForm, type EditableItem } from "./ItemForm";
import { ProductCard } from "./ProductCard";

import { useLocation } from "react-router-dom";
import { Navbar } from "./Navbar";

interface LocationState {
    mode?: "add" | "edit";
    initialItem?: EditableItem | null;
}

export function ManageItems() {

    const location = useLocation();
    const state = (location.state as LocationState | null) ?? null;

    const mode = state?.mode ?? "add";
    const initialItem = state?.initialItem ?? null;

    const [name, setName] = useState("");
    const [category, setCategory] = useState("");
    const [price, setPrice] = useState<number | "">("");
    const [stock, setStock] = useState<number | "">("");
    const [description, setDescription] = useState("");
    const [image, setImage] = useState<File | null>(null);

    const uploadedPreviewUrl = useMemo(
        () => (image ? URL.createObjectURL(image) : null),
        [image]
    );

        useEffect(() => {
            return () => {
                if (uploadedPreviewUrl) URL.revokeObjectURL(uploadedPreviewUrl);
            };
        }, [uploadedPreviewUrl]);

        const previewUrl = uploadedPreviewUrl ?? initialItem?.imageUrl ?? null;

    return (
        <div className="min-h-screen w-full bg-zinc-50 text-zinc-900 flex flex-col">
            <Navbar />
            <div className="mx-auto w-full max-w-6xl flex-1 px-4 pt-20 pb-6 sm:px-6 sm:pt-24 md:px-8 md:pt-26 lg:px-10 lg:pt-28 xl:pt-24 md:pb-10 grid grid-cols-1 xl:grid-cols-12 items-start xl:items-center gap-6 md:gap-8 xl:gap-10">
                <div className="w-full max-w-xl md:max-w-2xl lg:max-w-3xl mx-auto xl:max-w-none xl:col-span-7 bg-white rounded-md p-5 sm:p-6 md:p-8 lg:p-10 xl:p-8 shadow-md border border-zinc-200">
                    <ItemForm
                        mode={mode}
                        initialItem={initialItem}
                        name={name}
                        setName={setName}
                        category={category}
                        setCategory={setCategory}
                        price={price}
                        setPrice={setPrice}
                        stock={stock}
                        setStock={setStock}
                        description={description}
                        setDescription={setDescription}
                        image={image}
                        setImage={setImage}
                    />
                </div>

                <div className="w-full xl:col-span-5 flex justify-center">
                    <ProductCard
                        variant="customer"
                        item={{
                            id : initialItem?.id ?? 0,
                            name,
                            price: price === "" ? 0 : Number(price),
                            category,
                            imageUrl: previewUrl,
                        }}
                    />
                </div>
            </div>
        </div>
    );
}
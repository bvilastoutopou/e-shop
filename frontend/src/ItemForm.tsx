import { useEffect, useRef, useState, type ChangeEvent, type SubmitEvent } from "react";
import { useNavigate } from "react-router-dom";

export interface EditableItem {
    id: number;
    name: string;
    category: string;
    price: number;
    stock: number;
    description: string;
    imageUrl?: string | null;
}

export interface ItemFormProps {
    mode?: "add" | "edit";
    initialItem?: EditableItem | null;
    name: string;
    setName: (value: string) => void;
    category: string;
    setCategory: (value: string) => void;
    price: number | "";
    setPrice: (value: number | "") => void;
    stock: number | "";
    setStock: (value: number | "") => void;
    description: string;
    setDescription: (value: string) => void;
    image: File | null;
    setImage: (file: File | null) => void;
}



export function ItemForm({
    mode = "add",
    initialItem = null,
    name,
    setName,
    category,
    setCategory,
    price,
    setPrice,
    stock,
    setStock,
    description,
    setDescription,
    image,
    setImage,
}: ItemFormProps) {

    const isEdit = mode === "edit" && initialItem != null;

    const navigate = useNavigate();

    const fileInputRef = useRef<HTMLInputElement | null>(null);
    

    const [error, setError] = useState<string | null>(null);
    const [successMessage, setSuccessMessage] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const API_BASE_URL = "http://localhost:8080";

    useEffect(() => {
        if (!isEdit || !initialItem) return;

        setName(initialItem.name);
        setCategory(initialItem.category);
        setPrice(initialItem.price);
        setStock(initialItem.stock);
        setDescription(initialItem.description);
        setImage(null);
        if (fileInputRef.current) fileInputRef.current.value = "";
    }, [isEdit, initialItem, setName, setCategory, setPrice, setStock, setDescription, setImage]);
   
    const handleDelete = async () => {
        if (!isEdit || !initialItem) return;

        if (!window.confirm(`Delete "${initialItem.name}"? This cannot be undone.`)) {
            return;
        }

        setError(null);
        setSuccessMessage(null);
        setIsSubmitting(true);

        let response: Response;
        try {
            response = await fetch(`${API_BASE_URL}/api/items/deleteItem/${initialItem.id}`, {
                method: "DELETE",
                credentials: "include",
            });
        } catch {
            setError("Could not reach the server. Make sure the backend is running.");
            setIsSubmitting(false);
            return;
        }

        try {
            const text = await response.text();
            const data = text ? JSON.parse(text) : {};

            if (!response.ok) {
                setError(data.error || "Failed to delete item");
                return;
            }

            navigate("/admin/dashboard");
        } catch {
            setError("Received an unexpected response from the server while deleting item.");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
        e.preventDefault();
        setError(null);
        setSuccessMessage(null);
        setIsSubmitting(true);

        
        if(!image && !isEdit){
            setError("No image inserted");
            setIsSubmitting(false);
            return;
        }

        const formData = new FormData();
        formData.append("name", name);
        formData.append("description", description);
        formData.append("category", category);
        formData.append("price", String(price));
        formData.append("stock", String(stock));
        if(image)formData.append("image", image);
        

        try {
            let response;
            if(!isEdit){
                response = await fetch(`${API_BASE_URL}/api/items/addItem`, {
                    method: "POST",
                    credentials: "include",
                    body: formData,
                });
            }else{
                if (isEdit && !initialItem) {
                    setError("Missing item information for update.");
                    setIsSubmitting(false);
                    return;
                }
                response = await fetch(`${API_BASE_URL}/api/items/updateItem/${initialItem.id}`, {
                    method: "PUT",
                    credentials: "include",
                    body: formData,
                });
            }

            const data = await response.json();
            
            if (!response.ok) {
                setError(data.error || (isEdit ? "Failed to update item" : "Failed to add item"));
                return;
            }

            setSuccessMessage(isEdit ? `Item ${data.name} has succesfully been updated!`  :`Item ${data.name} has succesfully been added!`);
            if(!isEdit){
                setName("");
                setDescription("");
                setCategory("");
                setPrice("");
                setStock("");
                setImage(null);
                
            }
            if (fileInputRef.current) fileInputRef.current.value = "";
        } catch {
            setError("Could not reach the server. Make sure the backend is running.");
        } finally {
            setIsSubmitting(false);
        }
    };

    const uploadImage = async (e: ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
        if (!allowedTypes.includes(file.type)) {
            alert("Please choose a JPG, PNG, or WebP image.");
            e.target.value = "";
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            alert("Image must be 5MB or smaller.");
            e.target.value = "";
            return;
        }
        setImage(file);
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4 md:space-y-5 lg:space-y-6 xl:space-y-5 text-zinc-900">
                        <h1 className="text-2xl md:text-3xl lg:text-4xl xl:text-3xl font-bold text-zinc-900 text-center tracking-tight">
                            {isEdit ? "Edit Item" : "Add Item"}
                        </h1>

                        {error && (
                            <p
                                role="alert"
                                className="rounded-sm bg-rose-50 border border-rose-200 px-3.5 py-2.5 md:px-4 md:py-3 lg:px-5 lg:py-3.5 xl:px-3.5 xl:py-2.5 text-sm md:text-base lg:text-lg xl:text-sm text-rose-700"
                            >
                                {error}
                            </p>
                            )}

                        {successMessage && (
                            <p className="rounded-sm bg-indigo-50 border border-indigo-200 px-3.5 py-2.5 md:px-4 md:py-3 lg:px-5 lg:py-3.5 xl:px-3.5 xl:py-2.5 text-sm md:text-base lg:text-lg xl:text-sm text-indigo-800">
                               {successMessage}
                            </p>
                        )}


                        <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 md:gap-5 xl:gap-5 items-stretch">
                            <div className="xl:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-5 xl:gap-4">
                                <div className="flex flex-col space-y-1.5 md:space-y-2 xl:space-y-1.5">
                                    <label
                                        htmlFor="product-name"
                                        className="text-sm md:text-base lg:text-lg xl:text-sm font-medium text-zinc-700"
                                    >
                                        Product Name
                                    </label>
                                    <input
                                        id="product-name"
                                        type="text"
                                        value={name}
                                        required
                                        placeholder="Dice For Sale"
                                        onChange={(e) => setName(e.target.value)}
                                        className="w-full rounded-sm border border-zinc-300 bg-white px-3 py-2 md:px-4 md:py-3 lg:py-3.5 xl:px-3 xl:py-2 text-sm md:text-base lg:text-lg xl:text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 transition"
                                    />
                                </div>

                                <div className="flex flex-col space-y-1.5 md:space-y-2 xl:space-y-1.5">
                                    <label
                                        htmlFor="category"
                                        className="text-sm md:text-base lg:text-lg xl:text-sm font-medium text-zinc-700"
                                    >
                                        Category
                                    </label>
                                    <input
                                        id="category"
                                        type="text"
                                        placeholder="Random"
                                        value={category}
                                        required
                                        onChange={(e) => setCategory(e.target.value)}
                                        className="w-full rounded-sm border border-zinc-300 bg-white px-3 py-2 md:px-4 md:py-3 lg:py-3.5 xl:px-3 xl:py-2 text-sm md:text-base lg:text-lg xl:text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 transition"
                                    />
                                </div>

                                <div className="flex flex-col space-y-1.5 md:space-y-2 xl:space-y-1.5">
                                    <label
                                        htmlFor="price"
                                        className="text-sm md:text-base lg:text-lg xl:text-sm font-medium text-zinc-700"
                                    >
                                        Price
                                    </label>
                                    <input
                                        id="price"
                                        type="number"
                                        step="0.01"
                                        value={price}
                                        placeholder="2.00 $"
                                        required
                                        onChange={(e) => setPrice(e.target.value === "" ? "" : Number(e.target.value))}
                                        className="w-full rounded-sm border border-zinc-300 bg-white px-3 py-2 md:px-4 md:py-3 lg:py-3.5 xl:px-3 xl:py-2 text-sm md:text-base lg:text-lg xl:text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 transition"
                                    />
                                </div>

                                <div className="flex flex-col space-y-1.5 md:space-y-2 xl:space-y-1.5">
                                    <label
                                        htmlFor="stock"
                                        className="text-sm md:text-base lg:text-lg xl:text-sm font-medium text-zinc-700"
                                    >
                                        Stock
                                    </label>
                                    <input
                                        id="stock"
                                        type="number"
                                        value={stock}
                                        placeholder="10"
                                        required
                                        onChange={(e) => setStock(e.target.value === "" ? "" : Number(e.target.value))}
                                        className="w-full rounded-sm border border-zinc-300 bg-white px-3 py-2 md:px-4 md:py-3 lg:py-3.5 xl:px-3 xl:py-2 text-sm md:text-base lg:text-lg xl:text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 transition"
                                    />
                                </div>
                            </div>

                            <div className="xl:col-span-4 flex flex-col justify-end">
                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp"
                                    className="hidden"
                                    onChange={uploadImage}
                                />
                                <button
                                    type="button"
                                    onClick={() => fileInputRef.current?.click()}
                                    className="w-full h-24 md:h-28 lg:h-32 xl:h-full min-h-[6rem] rounded-md bg-gradient-to-br from-slate-800 via-indigo-700 to-indigo-600 px-4 py-3 text-white font-semibold shadow-xs hover:from-slate-900 hover:via-indigo-800 hover:to-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 active:scale-[0.99] transition cursor-pointer flex flex-col items-center justify-center gap-1.5"
                                >
                                    <span className="text-sm md:text-base lg:text-lg xl:text-sm text-center leading-tight break-all">
                                        {isEdit ? "Change Image" : "Upload Image"}
                                    </span>
                                    {image && (
                                        <span className="text-xs md:text-sm xl:text-xs font-normal text-indigo-100 text-center break-all line-clamp-2">
                                            {image.name}
                                        </span>
                                    )}
                                </button>
                            </div>
                        </div>

                        <div className="flex flex-col space-y-1.5 md:space-y-2 xl:space-y-1.5">
                            <label
                                htmlFor="description"
                                className="text-sm md:text-base lg:text-lg xl:text-sm font-medium text-zinc-700 text-center"
                            >
                                Description
                            </label>
                            <textarea
                                id="description"
                                value={description}
                                required
                                placeholder="Write a small description.."
                                onChange={(e) => setDescription(e.target.value)}
                                rows={4}
                                className="w-full rounded-md border border-zinc-300 bg-white px-3.5 py-2.5 md:px-4 md:py-3 lg:text-lg xl:text-sm text-sm md:text-base text-zinc-900 placeholder:text-zinc-400 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 transition resize-none"
                            />
                        </div>

                        <div className="flex gap-4 sm:gap-6 flex-col sm:flex-row items-center justify-center pt-1">
                            <button
                                type="submit"
                                disabled={isSubmitting}
                                className="w-full sm:w-44 lg:w-48 xl:w-44 rounded-sm bg-gradient-to-r from-slate-800 via-indigo-700 to-indigo-600 px-6 py-2.5 md:py-3 lg:py-3.5 xl:py-2.5 text-sm md:text-base lg:text-lg xl:text-sm font-semibold text-white shadow-xs hover:from-slate-900 hover:via-indigo-800 hover:to-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 active:scale-[0.98] transition cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                            >
                                {isSubmitting
                        ? isEdit
                            ? "Saving..."
                            : "Adding item..."
                        : isEdit
                            ? "Save changes"
                            : "Add item"}
                            </button>

                         {isEdit && (
                            <button
                                type="button"
                                disabled={isSubmitting}
                                onClick={handleDelete}
                               className="w-full sm:w-44 lg:w-48 xl:w-44 rounded-sm border border-rose-300 bg-white px-6 py-2.5 md:py-3 lg:py-3.5 xl:py-2.5 text-sm md:text-base lg:text-lg xl:text-sm font-semibold text-rose-700 shadow-2xs hover:bg-rose-50 hover:border-rose-400 focus:outline-none focus:ring-2 focus:ring-rose-500/30 active:scale-[0.98] transition cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                            >
                                Delete Item
                            </button>
                        )}
                        </div>
                    </form>
    );
}
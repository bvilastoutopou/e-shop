import { useRef,useMemo, useState, type ChangeEvent, type SubmitEvent, useEffect } from "react";

export function AddItems() {
    const [name, setName] = useState("");
    const [category, setCategory] = useState("");
    const [price, setPrice] = useState<number | "">("");
    const [stock, setStock] = useState<number | "">("");
    const [description, setDescription] = useState("");
    const [image, setImage] = useState<File | null>(null);

    const fileInputRef = useRef<HTMLInputElement | null>(null);
    const previewUrl = useMemo(() => (image ? URL.createObjectURL(image) : null), [image]);

    useEffect(() => {
        return () => {
            if (previewUrl) URL.revokeObjectURL(previewUrl);
        };
    }, [previewUrl]);

    const [error, setError] = useState<string | null>(null);
    const [successMessage, setSuccessMessage] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const API_BASE_URL = "http://localhost:8080";


    const handleSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
        e.preventDefault();
        setError(null);
        setSuccessMessage(null);
        setIsSubmitting(true);

        const formData = new FormData();
        formData.append("name", name);
        formData.append("description", description);
        formData.append("category", category);
        formData.append("price", String(price));
        formData.append("stock", String(stock));
        if (image) formData.append("image", image);

        try {
            const response = await fetch(`${API_BASE_URL}/api/items/addItem`, {
                method: "POST",
                credentials: "include",
                body: formData,
            });

            const data = await response.json();

            if (!response.ok) {
                setError(data.error || "Failed to add item");
                return;
            }

            setSuccessMessage(`Item ${data.name} has succesfully been added!`);
            setName("");
            setDescription("");
            setCategory("");
            setPrice("");
            setStock("");
            setImage(null);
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
        <div className="min-h-screen w-full bg-slate-100 text-slate-900 flex flex-col">
            <div className="w-full bg-gradient-to-r from-slate-500 via-teal-600 to-teal-700 px-5 py-3.5 md:px-8 md:py-4 shadow-md flex items-center justify-between">
                <div className="text-xl md:text-2xl font-bold tracking-tight text-white">
                    Eshop
                </div>
                <div className="h-9 w-9 md:h-11 md:w-11 rounded-full bg-slate-200/90 shadow-inner ring-2 ring-white/40" />
            </div>

            <div className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 md:px-8 md:py-10 grid grid-cols-1 xl:grid-cols-12 items-start xl:items-center gap-8 xl:gap-10">
                <div className="w-full max-w-2xl mx-auto xl:max-w-none xl:col-span-7 bg-white rounded-2xl md:rounded-3xl p-5 sm:p-6 md:p-8 xl:p-9 shadow-xl md:shadow-2xl border border-slate-100">
                    <form onSubmit={handleSubmit} className="space-y-4 md:space-y-5">
                        <h1 className="text-2xl md:text-3xl xl:text-4xl font-bold text-slate-900 text-center tracking-tight">
                            Add Item
                        </h1>

                        {error && (
                            <p
                                role="alert"
                                className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 md:px-5 md:py-4 xl:px-4 xl:py-3 text-sm md:text-lg xl:text-sm text-red-700"
                            >
                                {error}
                            </p>
                            )}

                        {successMessage && (
                            <p className="rounded-lg bg-teal-50 border border-teal-200 px-4 py-3 md:px-5 md:py-4 xl:px-4 xl:py-3 text-sm md:text-lg xl:text-sm text-teal-800">
                               {successMessage}
                            </p>
                        )}


                        <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 xl:gap-5 items-stretch">
                            <div className="xl:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="flex flex-col space-y-1.5">
                                    <label
                                        htmlFor="product-name"
                                        className="text-sm md:text-base font-medium text-slate-700"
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
                                        className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm md:text-base text-slate-900 shadow-2xs focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-500/30 transition"
                                    />
                                </div>

                                <div className="flex flex-col space-y-1.5">
                                    <label
                                        htmlFor="category"
                                        className="text-sm md:text-base font-medium text-slate-700"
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
                                        className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm md:text-base text-slate-900 shadow-2xs focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-500/30 transition"
                                    />
                                </div>

                                <div className="flex flex-col space-y-1.5">
                                    <label
                                        htmlFor="price"
                                        className="text-sm md:text-base font-medium text-slate-700"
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
                                        className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm md:text-base text-slate-900 shadow-2xs focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-500/30 transition"
                                    />
                                </div>

                                <div className="flex flex-col space-y-1.5">
                                    <label
                                        htmlFor="stock"
                                        className="text-sm md:text-base font-medium text-slate-700"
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
                                        className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm md:text-base text-slate-900 shadow-2xs focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-500/30 transition"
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
                                    className="w-full h-24 md:h-28 xl:h-full min-h-[6rem] rounded-xl bg-gradient-to-br from-slate-500 via-teal-600 to-teal-700 px-4 py-3 text-white font-semibold shadow-md hover:from-slate-600 hover:via-teal-700 hover:to-teal-800 focus:outline-none focus:ring-2 focus:ring-teal-500/40 transition cursor-pointer flex flex-col items-center justify-center gap-1.5"
                                >
                                    <span className="text-sm md:text-base text-center leading-tight break-all">
                                        Upload Image
                                    </span>
                                    {image && (
                                        <span className="text-xs font-normal text-white/90 text-center break-all line-clamp-2">
                                            {image.name}
                                        </span>
                                    )}
                                </button>
                            </div>
                        </div>

                        <div className="flex flex-col space-y-1.5">
                            <label
                                htmlFor="description"
                                className="text-sm md:text-base font-medium text-slate-700 text-center"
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
                                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm md:text-base text-slate-900 shadow-2xs focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-500/30 transition resize-none"
                            />
                        </div>

                        <div className="flex justify-center pt-1">
                            <button
                                type="submit"
                                disabled={isSubmitting}
                                className="w-full sm:w-44 rounded-xl bg-gradient-to-r from-slate-500 via-teal-600 to-teal-700 px-6 py-2.5 text-base font-semibold text-white shadow-sm hover:from-slate-600 hover:via-teal-700 hover:to-teal-800 focus:outline-none focus:ring-2 focus:ring-teal-500/40 transition cursor-pointer"
                            >
                                {isSubmitting ? "Adding item..." : "Add item"}
                            </button>
                        </div>
                    </form>
                </div>

                <div className="w-full xl:col-span-5 flex justify-center">
                    <div className="w-full max-w-sm bg-white rounded-2xl overflow-hidden shadow-xl md:shadow-2xl border border-slate-100 flex flex-col">
                        <div className="w-full h-52 sm:h-56 bg-slate-200 overflow-hidden flex items-center justify-center">
                            {previewUrl ? (
                                <img
                                    src={previewUrl}
                                    alt={name || "Preview"}
                                    className="w-full h-full object-cover"
                                />
                            ) : (
                                <span className="text-sm font-medium text-slate-500">placeholder</span>
                            )}
                        </div>

                        <div className="p-5 flex flex-col gap-4 flex-1 justify-between">
                            <div className="space-y-1.5">
                                <p className="text-lg md:text-xl font-bold text-slate-900 break-words">
                                    {name}
                                </p>
                                <p className="text-base md:text-lg font-medium text-slate-700">
                                    {price === "" ? "0 $" : `${price} $`}
                                </p>
                            </div>

                            <div className="flex items-center justify-between gap-3 pt-1">
                                <p className="inline-flex items-center justify-center rounded-full bg-gradient-to-r from-slate-500 via-teal-600 to-teal-700 px-4 py-1.5 text-xs font-semibold text-white shadow-2xs truncate max-w-[9rem]">
                                    {category.trim() || "Random"}
                                </p>

                                <button
                                    type="button"
                                    className="rounded-xl bg-gradient-to-r from-slate-500 via-teal-600 to-teal-700 px-5 py-2 text-sm font-semibold text-white shadow-sm hover:from-slate-600 hover:via-teal-700 hover:to-teal-800 focus:outline-none focus:ring-2 focus:ring-teal-500/40 transition cursor-pointer"
                                >
                                    Add to cart
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
import { useState, type SubmitEvent } from "react";
import { Link } from "react-router-dom";

export function AdminDashboard(){

    const [search,setSearch] = useState("");

    return (
        <div >
            <div className="gap-4 px-8 fixed grid-cols-[0fr_auto_1fr] grid xl:grid-cols-[1fr_auto_1fr] items-center w-full py-6 bg-gradient-to-r from-slate-500 via-teal-600 to-teal-700">
                <div></div>
                <input id="search" placeholder="Search Items" type="text" value={search} className=" justify-self-center md:w-140 md:h-22 xl:placeholder:text-base md:placeholder:text-3xl w-55 xl:w-auto xl:h-13 h-12 text-left bg-white py-2 xl:pr-60 pl-5 focus:outline-none rounded-lg justify-center items-center" onChange={(e) => setSearch(e.target.value)}/>
                <div className="justify-self-end rounded-full bg-gray-400 w-16 md:h-24 md:w-24 h-16 xl:w-14 xl:h-14">

                </div>
            </div>
            <div></div>
            <button className="fixed md:w-30 md:text-5xl md:h-30 text-2xl xl:text-2xl bottom-6 right-6 z-20 w-18 h-18 xl:w-14 xl:h-14 text-white bg-gradient-to-br from-teal-400 via-teal-600 to-teal-800 rounded-full">+</button>

        </div>
    );
}
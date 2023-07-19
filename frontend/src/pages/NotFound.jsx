import { assets } from "../assets/assets";

const NotFound = () => {
    return (
        <div className="flex items-center justify-center w-full px-5 py-20">
            <div className="flex flex-col items-center gap-6 p-5">
                <img
                    src={assets.not_found}
                    alt="Page not found"
                    className="w-full max-w-md object-contain"
                />

                <h1 className="text-2xl md:text-4xl font-medium text-center text-gray-800">
                    Oops! This page does not exist.
                </h1>

                <p className="text-gray-500 text-center">
                    The page you are looking for might have been removed or moved.
                </p>
            </div>
        </div>
    );
};

export default NotFound;
import RootLayout from "../../../components/RootLayout";
import { MdConstruction } from "react-icons/md";

const InstituteAdminContactUs = () => {
    return (
        <RootLayout title="Contact Us">
            <div className="p-6">
                <div className="bg-white border border-gray-100 rounded-2xl shadow-sm min-h-[400px] flex flex-col items-center justify-center text-center">

                    <div className="h-24 w-24 rounded-full bg-amber-100 flex items-center justify-center mb-6">
                        <MdConstruction className="text-5xl text-amber-600" />
                    </div>

                    <h1 className="text-3xl font-bold text-gray-800 mb-3">
                        Contact Us
                    </h1>

                    <p className="text-lg font-medium text-amber-600 mb-2">
                        Page Under Construction
                    </p>

                    <p className="text-gray-500 max-w-lg">
                        We're currently working on this section to provide a better
                        support experience for institute administrators. Please check
                        back soon.
                    </p>

                    <div className="mt-8 px-6 py-3 rounded-full bg-gray-100 text-gray-600 text-sm font-medium">
                        🚧 Coming Soon
                    </div>
                </div>
            </div>
        </RootLayout>
    );
};

export default InstituteAdminContactUs;
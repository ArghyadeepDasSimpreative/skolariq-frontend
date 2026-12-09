import { FaThLarge, FaTable } from 'react-icons/fa';
import { motion } from 'framer-motion';

const ViewToggle = ({ viewMode, setViewMode }) => {
    const options = [
        { label: 'Grid', value: 'grid', icon: <FaThLarge /> },
        { label: 'Table', value: 'table', icon: <FaTable /> },
    ];

    return (
        <div className="flex bg-gray-100 rounded-md p-1 space-x-1 w-fit border border-gray-300 mx-3">
            {options.map((opt) => {
                const isActive = viewMode === opt.value;

                return (
                    <motion.button
                        key={opt.value}
                        onClick={() => setViewMode(opt.value)}
                        className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-lg font-medium transition-colors duration-300 cursor-pointer
                            ${isActive ? 'bg-blue-600 text-white' : 'text-gray-600 hover:bg-blue-100'}
                        `}
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1 }}
                    >
                        {opt.icon}
                        {/* <span>{opt.label} View</span> */}
                    </motion.button>
                );
            })}
        </div>
    );
};

export default ViewToggle;

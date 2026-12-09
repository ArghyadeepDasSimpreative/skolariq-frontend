import { IoClose } from "react-icons/io5";
import { motion } from "framer-motion";
import { useEffect } from "react";

const ModalComponent = ({ isOpen, onClose, children, allowOverlayClick = true }) => {
    useEffect(() => {
        document.body.style.overflow = isOpen ? "hidden" : "auto";
        return () => {
            document.body.style.overflow = "auto";
        };
    }, [isOpen]);

    if (!isOpen) return null;

    const modalVariants = {
        hidden: { opacity: 0, scale: 0.95 },
        visible: { opacity: 1, scale: 1, transition: { duration: 0.3 } },
        exit: { opacity: 0, scale: 0.95, transition: { duration: 0.2 } }
    };

    return (
        <div className="fixed inset-0 flex items-center justify-center z-100">
            {allowOverlayClick && (
                <div
                    className="absolute inset-0 bg-black/30 backdrop-blur-sm"
                    onClick={onClose}
                ></div>
            )}

            <motion.div
                className="relative bg-white p-6 rounded-lg shadow-2xl w-auto max-w-[80vw] min-w-[400px] min-h-[250px] z-10 flex flex-col"
                variants={modalVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
            >
                <button
                    className="absolute top-3 right-3 text-gray-500 hover:text-gray-800"
                    onClick={onClose}
                >
                    <IoClose size={20} className="cursor-pointer"/>
                </button>

                <div className="mt-6 flex-grow overflow-auto">{children}</div>
            </motion.div>
        </div>
    );
};

export default ModalComponent;

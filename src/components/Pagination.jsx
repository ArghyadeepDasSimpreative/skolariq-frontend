// const Pagination = ({ currentPage, totalItems, itemsPerPage, onPageChange }) => {
//     const totalPages = Math.ceil(totalItems / itemsPerPage);

//     // Function to generate page numbers (with some extra for prev/next)
//     const generatePageNumbers = () => {
//         const pages = [];
//         const maxPagesToShow = 5; // Maximum number of pages to display at once

//         // Calculate the range of pages to show
//         let startPage = Math.max(currentPage - 2, 1); // Start 2 pages before current page
//         let endPage = Math.min(currentPage + 2, totalPages); // End 2 pages after current page

//         // If there are too few pages to fill the range, adjust the start and end
//         if (endPage - startPage < maxPagesToShow - 1) {
//             startPage = Math.max(1, endPage - maxPagesToShow + 1);
//         }

//         for (let i = startPage; i <= endPage; i++) {
//             pages.push(i);
//         }

//         return pages;
//     };

//     const handlePageClick = (pageNumber) => {
//         if (pageNumber >= 1 && pageNumber <= totalPages) {
//             onPageChange(pageNumber);
//         }
//     };

//     return (
//         <div className="fixed bottom-0 left-1/2 transform -translate-x-1/2 flex items-center justify-center space-x-2 mt-4 z-10 bg-white py-2 px-4 shadow-md">
//             <button
//                 onClick={() => handlePageClick(currentPage - 1)}
//                 disabled={currentPage === 1}
//                 className={`px-4 py-2 text-sm font-semibold cursor-pointer rounded-md border ${currentPage === 1 ? 'text-gray-400 border-gray-300 cursor-not-allowed' : 'text-blue-600 border-blue-600 hover:bg-blue-600 hover:text-white'}`}
//             >
//                 Prev
//             </button>

//             {generatePageNumbers().map((page) => (
//                 <button
//                     key={page}
//                     onClick={() => handlePageClick(page)}
//                     className={`px-4 py-2 text-sm font-semibold cursor-pointer rounded-md border ${currentPage === page ? 'bg-blue-600 text-white border-blue-600' : 'text-blue-600 border-gray-300 hover:bg-blue-100'}`}
//                 >
//                     {page}
//                 </button>
//             ))}

//             <button
//                 onClick={() => handlePageClick(currentPage + 1)}
//                 disabled={currentPage === totalPages}
//                 className={`px-4 py-2 text-sm font-semibold cursor-pointer rounded-md border ${currentPage === totalPages ? 'text-gray-400 border-gray-300 cursor-not-allowed' : 'text-blue-600 border-blue-600 hover:bg-blue-600 hover:text-white'}`}
//             >
//                 Next
//             </button>
//         </div>
//     );
// };

// export default Pagination;


import { useState, useMemo } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { FiChevronLeft, FiChevronRight, FiChevronsLeft, FiChevronsRight } from "react-icons/fi";

/* ─── Theme: blue, orange, black, white (+ neutral grays) ─────────────── */
const THEME = {
    blue: "#1d4ed8",
    blueLight: "#eff6ff",
    blueRing: "#bfdbfe",
    orange: "#ea580c",
    black: "#111111",
    white: "#ffffff",
    border: "#e5e7eb",
    muted: "#6b7280",
    disabled: "#c4c9d2",
};

const range = (start, end) =>
    Array.from({ length: Math.max(end - start + 1, 0) }, (_, i) => start + i);

/**
 * Builds the list of items to render, e.g.
 * [1, "dots-left", 4, 5, 6, "dots-right", 20]
 */
const getPageItems = (current, total, siblings = 1) => {
    const maxWithoutDots = siblings * 2 + 5;
    if (total <= maxWithoutDots) return range(1, total);

    const left = Math.max(current - siblings, 1);
    const right = Math.min(current + siblings, total);
    const showLeftDots = left > 2;
    const showRightDots = right < total - 1;

    if (!showLeftDots && showRightDots) {
        return [...range(1, 3 + siblings * 2), "dots-right", total];
    }
    if (showLeftDots && !showRightDots) {
        return [1, "dots-left", ...range(total - (2 + siblings * 2), total)];
    }
    return [1, "dots-left", ...range(left, right), "dots-right", total];
};

let paginationInstanceCounter = 0;

/* ─── Small icon button (first / prev / next / last) ──────────────────── */
const NavButton = ({ onClick, disabled, label, children, reduceMotion }) => (
    <motion.button
        type="button"
        onClick={onClick}
        disabled={disabled}
        aria-label={label}
        title={label}
        whileHover={disabled || reduceMotion ? undefined : { y: -1 }}
        whileTap={disabled || reduceMotion ? undefined : { scale: 0.94 }}
        transition={{ type: "spring", stiffness: 500, damping: 30 }}
        className="inline-flex items-center justify-center h-9 w-9 rounded-lg border text-sm transition-colors
               focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-1"
        style={{
            background: THEME.white,
            borderColor: THEME.border,
            color: disabled ? THEME.disabled : THEME.black,
            cursor: disabled ? "not-allowed" : "pointer",
            "--tw-ring-color": THEME.blue,
        }}
        onMouseEnter={(e) => {
            if (disabled) return;
            e.currentTarget.style.background = THEME.blueLight;
            e.currentTarget.style.borderColor = THEME.blue;
            e.currentTarget.style.color = THEME.blue;
        }}
        onMouseLeave={(e) => {
            if (disabled) return;
            e.currentTarget.style.background = THEME.white;
            e.currentTarget.style.borderColor = THEME.border;
            e.currentTarget.style.color = THEME.black;
        }}
    >
        {children}
    </motion.button>
);

const Pagination = ({
    currentPage,
    totalItems,
    itemsPerPage,
    onPageChange,
    fixed = true, // set to false to render in normal page flow instead of floating at the bottom
}) => {
    const reduceMotion = useReducedMotion();
    // Unique id so several paginations on one page don't share the same sliding highlight
    const [instanceId] = useState(() => `pagination-${++paginationInstanceCounter}`);

    const totalPages = Math.max(Math.ceil((Number(totalItems) || 0) / (Number(itemsPerPage) || 1)), 0);
    const safeCurrent = Math.min(Math.max(Number(currentPage) || 1, 1), Math.max(totalPages, 1));

    const items = useMemo(
        () => getPageItems(safeCurrent, totalPages, 1),
        [safeCurrent, totalPages]
    );

    if (totalPages < 1) return null;

    const handlePageClick = (pageNumber) => {
        if (pageNumber >= 1 && pageNumber <= totalPages && pageNumber !== safeCurrent) {
            onPageChange(pageNumber);
        }
    };

    const isFirst = safeCurrent === 1;
    const isLast = safeCurrent === totalPages;

    const nav = (
        <motion.nav
            role="navigation"
            aria-label="Pagination"
            initial={reduceMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: "spring", stiffness: 260, damping: 26 }}
            className="pointer-events-auto inline-flex items-center gap-1.5 rounded-2xl px-2.5 py-2"
            style={{
                background: THEME.white,
                border: `1px solid ${THEME.border}`,
                boxShadow: "0 1px 2px rgba(0,0,0,0.04), 0 8px 24px rgba(17,17,17,0.10)",
            }}
        >
            {/* First / Prev */}
            <div className="hidden sm:block">
                <NavButton
                    onClick={() => handlePageClick(1)}
                    disabled={isFirst}
                    label="First page"
                    reduceMotion={reduceMotion}
                >
                    <FiChevronsLeft size={16} />
                </NavButton>
            </div>
            <NavButton
                onClick={() => handlePageClick(safeCurrent - 1)}
                disabled={isFirst}
                label="Previous page"
                reduceMotion={reduceMotion}
            >
                <FiChevronLeft size={16} />
            </NavButton>

            {/* Page numbers */}
            <div className="flex items-center gap-1 px-1">
                {items.map((item) => {
                    if (typeof item === "string") {
                        return (
                            <span
                                key={item}
                                aria-hidden="true"
                                className="inline-flex h-9 w-7 items-center justify-center text-sm select-none"
                                style={{ color: THEME.muted }}
                            >
                                …
                            </span>
                        );
                    }

                    const isActive = item === safeCurrent;
                    return (
                        <motion.button
                            key={item}
                            type="button"
                            onClick={() => handlePageClick(item)}
                            aria-label={`Page ${item}`}
                            aria-current={isActive ? "page" : undefined}
                            whileHover={isActive || reduceMotion ? undefined : { y: -1 }}
                            whileTap={reduceMotion ? undefined : { scale: 0.94 }}
                            transition={{ type: "spring", stiffness: 500, damping: 30 }}
                            className="relative inline-flex h-9 min-w-[2.25rem] items-center justify-center rounded-lg px-2.5 text-sm font-semibold
                         focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-1"
                            style={{
                                color: isActive ? THEME.white : THEME.black,
                                cursor: isActive ? "default" : "pointer",
                                "--tw-ring-color": THEME.blue,
                            }}
                            onMouseEnter={(e) => {
                                if (!isActive) e.currentTarget.style.background = THEME.blueLight;
                            }}
                            onMouseLeave={(e) => {
                                if (!isActive) e.currentTarget.style.background = "transparent";
                            }}
                        >
                            {isActive && (
                                <motion.span
                                    layoutId={`${instanceId}-active-pill`}
                                    className="absolute inset-0 rounded-lg"
                                    style={{
                                        background: THEME.blue,
                                        boxShadow: "0 2px 6px rgba(29,78,216,0.35)",
                                    }}
                                    transition={
                                        reduceMotion
                                            ? { duration: 0 }
                                            : { type: "spring", stiffness: 420, damping: 34 }
                                    }
                                />
                            )}
                            <span className="relative z-10 tabular-nums">{item}</span>
                        </motion.button>
                    );
                })}
            </div>

            {/* Next / Last */}
            <NavButton
                onClick={() => handlePageClick(safeCurrent + 1)}
                disabled={isLast}
                label="Next page"
                reduceMotion={reduceMotion}
            >
                <FiChevronRight size={16} />
            </NavButton>
            <div className="hidden sm:block">
                <NavButton
                    onClick={() => handlePageClick(totalPages)}
                    disabled={isLast}
                    label="Last page"
                    reduceMotion={reduceMotion}
                >
                    <FiChevronsRight size={16} />
                </NavButton>
            </div>

            {/* Page x of y */}
            <div
                className="ml-1 hidden md:flex items-center border-l pl-3 pr-1 text-xs whitespace-nowrap"
                style={{ borderColor: THEME.border, color: THEME.muted }}
            >
                Page{" "}
                <span className="mx-1 font-semibold tabular-nums" style={{ color: THEME.black }}>
                    {safeCurrent}
                </span>
                of
                <span className="ml-1 font-semibold tabular-nums" style={{ color: THEME.black }}>
                    {totalPages}
                </span>
            </div>
        </motion.nav>
    );

    if (!fixed) {
        return <div className="flex w-full justify-center">{nav}</div>;
    }

    // Outer wrapper handles centering so framer-motion's transform doesn't clash with Tailwind's
    return (
        <div className="pointer-events-none fixed inset-x-0 bottom-4 z-10 flex justify-center px-3">
            {nav}
        </div>
    );
};

export default Pagination;
import { FiAward, FiBookOpen } from "react-icons/fi"

const StudentPriBadge = ({ value = null }) => {
    console.log("StudentPriBadge value:", value)  // Debugging line to check the value prop
    const numericValue = Number(value)
    const displayValue = Number.isFinite(numericValue)
        ? numericValue.toFixed(2).replace(/\.00$/, "")
        : "N/A"

    return (
        <div
            className="group relative inline-flex shrink-0 items-center gap-3 overflow-hidden rounded-2xl border border-amber-300/80 bg-gradient-to-br from-amber-50 via-yellow-50 to-white px-3.5 py-2.5 shadow-[0_4px_14px_rgba(180,120,0,0.10)]"
            aria-label={`Student PRI: ${displayValue} out of 10`}
        >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400 to-yellow-500 text-white shadow-sm">
                <FiAward className="text-[17px]" />
            </div>

            <div className="flex min-w-0 flex-col leading-none">
                <div className="mb-1 flex items-center gap-1.5">
                    <FiBookOpen className="text-[11px] text-amber-700" />
                    <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-amber-700">
                        Student PRI
                    </span>
                </div>
                <div className="flex items-baseline gap-1">
                    <span className="text-[19px] font-extrabold tracking-tight text-gray-900">
                        {displayValue}
                    </span>
                    <span className="text-[11px] font-semibold text-gray-500">
                        /10
                    </span>
                </div>
            </div>
        </div>
    )
}

export default StudentPriBadge

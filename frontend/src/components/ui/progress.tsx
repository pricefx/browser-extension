"use client"

import * as React from "react"
import * as ProgressPrimitive from "@radix-ui/react-progress"

import { cn } from "@/lib/utils"

interface ProgressProps {
    className?: string
    value?: number | null | undefined
    showValue?: boolean
}

const Progress = ({ className, value, showValue, ...props }: ProgressProps) => {
    const ProgressInner = React.forwardRef<
        React.ElementRef<typeof ProgressPrimitive.Root>,
        React.ComponentPropsWithoutRef<typeof ProgressPrimitive.Root>
    >(({}, ref) => (
        <ProgressPrimitive.Root
            ref={ref}
            className={cn("relative h-4 w-full overflow-hidden rounded-full bg-background", className)}
            {...props}>
            <ProgressPrimitive.Indicator
                className="flex h-full w-full  items-center bg-slate-400 transition-all dark:bg-slate-700"
                style={{ transform: `translateX(-${100 - (value || 0)}%)` }}>
                {showValue && (
                    <>
                        {/*{(value || 0) < 30 ?*/}
                        {/*    (*/}

                        {/*        <div*/}
                        {/*            className="text-center text-white font-semibold w-full text-sm"*/}
                        {/*            style={{transform: `translateX(${(100 - (value || 0))}%)`}}*/}
                        {/*        >*/}
                        {/*            {value.toFixed(1) + "%"}*/}
                        {/*        </div>*/}
                        {/*    ) : (*/}
                        {/*        <div*/}
                        {/*            className="text-center text-white font-bold w-full text-sm"*/}
                        {/*            style={{transform: `translateX(${((100 - (value || 0)) / 2)}%)`}}>*/}
                        {/*            {value.toFixed(1) + "%"}*/}
                        {/*        </div>*/}
                        {/*    )*/}

                        {/*}*/}

                        <div
                            className="w-full text-center text-xs font-semibold text-slate-700 dark:text-slate-300"
                            style={{
                                transform: `translateX(${100 - (value || 0)}%)`
                            }}>
                            {value.toFixed(1) + "%"}
                        </div>
                    </>
                )}
            </ProgressPrimitive.Indicator>
        </ProgressPrimitive.Root>
    ))

    ProgressInner.displayName = ProgressPrimitive.Root.displayName

    return <ProgressInner />
}

export { Progress }

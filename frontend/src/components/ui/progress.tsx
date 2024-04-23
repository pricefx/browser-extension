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
            className={cn("pbx-relative pbx-h-4 pbx-w-full pbx-overflow-hidden pbx-rounded-full pbx-bg-background", className)}
            {...props}>
            <ProgressPrimitive.Indicator
                className="pbx-flex pbx-h-full pbx-w-full  pbx-items-center pbx-bg-slate-400 pbx-transition-all dark:pbx-bg-slate-700"
                style={{ transform: `translateX(-${100 - (value || 0)}%)` }}>
                {showValue && (
                    <>
                        {/*{(value || 0) < 30 ?*/}
                        {/*    (*/}

                        {/*        <div*/}
                        {/*            className="pbx-text-center pbx-text-white pbx-font-semibold pbx-w-full pbx-text-sm"*/}
                        {/*            style={{transform: `translateX(${(100 - (value || 0))}%)`}}*/}
                        {/*        >*/}
                        {/*            {value.toFixed(1) + "%"}*/}
                        {/*        </div>*/}
                        {/*    ) : (*/}
                        {/*        <div*/}
                        {/*            className="pbx-text-center pbx-text-white pbx-font-bold pbx-w-full pbx-text-sm"*/}
                        {/*            style={{transform: `translateX(${((100 - (value || 0)) / 2)}%)`}}>*/}
                        {/*            {value.toFixed(1) + "%"}*/}
                        {/*        </div>*/}
                        {/*    )*/}

                        {/*}*/}

                        <div
                            className="pbx-w-full pbx-text-center pbx-text-xs pbx-font-semibold pbx-text-slate-700 dark:pbx-text-slate-300"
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

import { clsx } from "clsx"

type TBodyProps = {
    children: React.ReactNode
}

const getAlignText = (alignText) => {
    switch (alignText) {
        case "left":
            return "text-left"
        case "center":
            return "text-center"
        case "right":
            return "text-right"
        default:
            return ""
    }
}

function withProperties<A, B>(component: A, properties: B): A & B {
    ;(Object.keys(properties as any) as (keyof B)[]).forEach((key) => {
        Object.assign(component as any, { [key]: properties[key] })
    })
    return component as A & B
}

const TBody = ({ children }: TBodyProps) => {
    return <tbody className="divide-grayish-600 bg-grayish-900 divide-y">{children}</tbody>
}

type THProps = {
    alignText?: "left" | "center" | "right"
}

const TH = ({ children, className, alignText = "left", ...props }: THProps & React.ComponentPropsWithoutRef<"th">) => {
    const style =
        "px-1 py-3 bg-grayish-700 text-xs leading-4 font-medium text-grayish-100 uppercase tracking-wider truncate"

    return (
        <th className={clsx(style, className, getAlignText(alignText))} {...props}>
            {children}
        </th>
    )
}

type TDProps = {
    alignText?: "left" | "center" | "right"
    noPadding?: boolean
}

const TD = ({
    children,
    noPadding,
    className,
    alignText = "left",
}: TDProps & React.ComponentPropsWithoutRef<"td">) => {
    const style = "text-sm leading-5"

    return (
        <td className={clsx(style, className, { "px-4 py-4": !noPadding }, getAlignText(alignText))}>
            {children}
        </td>
    )
}

type TableProps = {
    children: React.ReactNode
}

const Table = ({ children }: TableProps) => {
    return (
        <div className="flex flex-col">
            <div className="auto">
                <div className="inline-block min-w-full align-middle">
                    <div className="rounded-lg shadow md:mx-0 lg:mx-0">
                        <table className="min-w-full">{children}</table>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default withProperties(Table, { TH, TBody, TD })

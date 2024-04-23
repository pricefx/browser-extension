import { clsx } from "clsx"

type TBodyProps = {
    children: React.ReactNode
}

const getAlignText = (alignText) => {
    switch (alignText) {
        case "left":
            return "pbx-text-left"
        case "center":
            return "pbx-text-center"
        case "right":
            return "pbx-text-right"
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
    return <tbody className="pbx-divide-grayish-600 pbx-bg-grayish-900 pbx-divide-y">{children}</tbody>
}

type THProps = {
    alignText?: "left" | "center" | "right"
}

const TH = ({ children, className, alignText = "left", ...props }: THProps & React.ComponentPropsWithoutRef<"th">) => {
    const style =
        "pbx-px-1 pbx-py-3 pbx-bg-grayish-700 pbx-text-xs pbx-leading-4 pbx-font-medium pbx-text-grayish-100 pbx-uppercase pbx-tracking-wider pbx-truncate"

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

const TD = ({ children, noPadding, className, alignText = "left" }: TDProps & React.ComponentPropsWithoutRef<"td">) => {
    const style = "pbx-text-sm pbx-leading-5"

    return <td className={clsx(style, className, { "pbx-px-4 pbx-py-4": !noPadding }, getAlignText(alignText))}>{children}</td>
}

type TableProps = {
    children: React.ReactNode
}

const Table = ({ children }: TableProps) => {
    return (
        <div className="pbx-flex pbx-flex-col">
            <div className="auto">
                <div className="pbx-inline-block pbx-min-w-full pbx-align-middle">
                    <div className="pbx-rounded-lg pbx-shadow md:pbx-mx-0 lg:pbx-mx-0">
                        <table className="pbx-min-w-full">{children}</table>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default withProperties(Table, { TH, TBody, TD })

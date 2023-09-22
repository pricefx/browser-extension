export const SPACE = "__S__"
export const navItemsDefault = [
    { id: 1, label: "DB", href: "#/dashboards", tooltip: "Dashboards" },
    { id: 2, label: SPACE, href: "" },
    { id: 3, label: "DS", href: "#/pa/data-manager/datasources", tooltip: "Data Sources" },
    { id: 4, label: "DM", href: "#/pa/data-manager/datamarts", tooltip: "Datamarts" },
    { id: 5, label: "DL", href: "#/pa/data-manager/dataloads", tooltip: "Dataloads" },
    { id: 6, label: SPACE, href: "" },
    { id: 7, label: "PL", href: "#/pb/pricelists", tooltip: "Pricelists" },
    { id: 8, label: "PG", href: "#/pb/lpgs", tooltip: "Live Price Grids" },
    { id: 9, label: SPACE, href: "" },
    { id: 10, label: "Q", href: "#/qc/quotes", tooltip: "Quotes" },
    { id: 11, label: "CT", href: "#/pm/contracts", tooltip: "Contracts" },
    { id: 12, label: "RA", href: "#/rm/rebate-agreements", tooltip: "Rebate Agreements" },
    // {id: 1, label: "RR", href: "#/rm/rebate-records" , tooltip: "},
    { id: 13, label: SPACE, href: "" },
    { id: 14, label: "P", href: "#/md/products", tooltip: "Product Master" },
    { id: 15, label: "PX", href: "#/md/product-extensions", tooltip: "Product Extensions" },
    {
        id: 16,
        label: "PX",
        href: "#/administration/configuration/md/product-master-extension",
        icon: "Settings",
        tooltip: "PX Configuration"
    },
    { id: 17, label: SPACE, href: "" },
    { id: 18, label: "C", href: "#/md/customers", tooltip: "Customer Master" },
    { id: 19, label: "CX", href: "#/md/customer-extensions", tooltip: "Customer Extensions" },
    {
        id: 20,
        label: "CX",
        href: "#/administration/configuration/md/customer-master-extension",
        icon: "Settings",
        tooltip: "CX Configuration"
    },
    { id: 21, label: SPACE, href: "" },
    { id: 22, label: "PP", href: "#/parameters", tooltip: "Company Parameters" },
    {
        id: 23,
        label: "CF",
        href: "#/administration/configuration/system-configuration/calculation-flow",
        tooltip: "Calculation Flow"
    },
    {
        id: 24,
        label: "CFS",
        href: "#/administration/configuration/cfs/calculated-field-sets",
        tooltip: "Calculated Field Sets"
    },
    { id: 25, label: "U", href: "#/administration/useradmin", tooltip: "User Admin" },
    { id: 26, label: SPACE, href: "" },
    {
        id: 27,
        label: "GS",
        href: "#/administration/configuration/system-configuration/general-settings",
        tooltip: "General Settings"
    }, //icon: cogIcon},
    { id: 28, label: "Logic", href: "#/administration/logics/calculationlogics/genericlogic", tooltip: "Logics" },
    { id: 29, label: SPACE, href: "" },
    { id: 30, label: "Jobs", href: "#/administration/logs/jobs", tooltip: "Jobs" },
    {
        id: 31,
        label: "Logs",
        href: "/pricefx/{{partition}}/servelog",
        target: "_blank",
        tooltip: "Logs"
    },
]
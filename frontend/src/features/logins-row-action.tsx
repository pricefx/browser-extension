import {
    Archive,
    ArrowUpRight,
    Copy,
    Key,
    Lock,
    MoreHorizontal,
    Pen,
    ScanText,
    Star,
    Trash,
    UserPlus
} from "lucide-react"

import { Button } from "@/components/ui/button"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger
} from "@/components/ui/dropdown-menu"
import type { LoginData } from "@/types/types"

interface DataTableRowActionsProps<TData> {
    item: LoginData
    doLoginAction: (login: LoginData) => void
    passwordToClipboardAction: (login: LoginData) => void
    loginToClipboardAction: (login: LoginData) => void
    editAction: (login: LoginData) => void
    duplicateAction: (login: LoginData) => void
    archiveAction: (login: LoginData) => void
    deleteAction: (login: LoginData) => void
    favouriteAction: (login: LoginData) => void
    updatePasswordAction: (login: LoginData) => void
    createAdminAction: (login: LoginData) => void
}

export function LoginsRowAction<TData>({
    item,
    doLoginAction,
    passwordToClipboardAction,
    loginToClipboardAction,
    editAction,
    duplicateAction,
    archiveAction,
    deleteAction,
    favouriteAction,
    updatePasswordAction,
    createAdminAction
}: DataTableRowActionsProps<TData>) {
    const stopPropagation = (e, fn) => {
        e.stopPropagation()
        fn(item)
    }

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button
                    variant="ghost"
                    className="pbx-flex pbx-h-8 pbx-w-8 pbx-p-0 hover:pbx-bg-slate-300 data-[state=open]:pbx-bg-muted hover:dark:pbx-bg-slate-700">
                    <MoreHorizontal className="icon-sm" />
                    <span className="pbx-sr-only">Open menu</span>
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={(e) => stopPropagation(e, doLoginAction)}>
                    <ArrowUpRight className="pbx-mr-2 pbx-h-3.5 pbx-w-3.5 pbx-text-muted-foreground/70" />
                    Log In
                </DropdownMenuItem>
                <DropdownMenuItem onClick={(e) => stopPropagation(e, passwordToClipboardAction)}>
                    <Key className="pbx-mr-2 pbx-h-3.5 pbx-w-3.5 pbx-text-muted-foreground/70" />
                    Copy Password
                </DropdownMenuItem>
                <DropdownMenuItem onClick={(e) => stopPropagation(e, loginToClipboardAction)}>
                    <ScanText className="pbx-mr-2 pbx-h-3.5 pbx-w-3.5 pbx-text-muted-foreground/70" />
                    Copy Entire Login
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={(e) => stopPropagation(e, editAction)}>
                    <Pen className="pbx-mr-2 pbx-h-3.5 pbx-w-3.5 pbx-text-muted-foreground/70" />
                    Edit
                </DropdownMenuItem>
                <DropdownMenuItem onClick={(e) => stopPropagation(e, duplicateAction)}>
                    <Copy className="pbx-mr-2 pbx-h-3.5 pbx-w-3.5 pbx-text-muted-foreground/70" />
                    Duplicate
                </DropdownMenuItem>
                <DropdownMenuItem onClick={(e) => stopPropagation(e, favouriteAction)}>
                    <Star className="pbx-mr-2 pbx-h-3.5 pbx-w-3.5 pbx-text-muted-foreground/70" />
                    {item.isFavourite ? "Unfavorite" : "Favorite"}
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={(e) => stopPropagation(e, archiveAction)}>
                    <Archive className="pbx-mr-2 pbx-h-3.5 pbx-w-3.5 pbx-text-muted-foreground/70" />
                    Archive
                </DropdownMenuItem>
                <DropdownMenuItem
                    className={"pbx-text-red-500 focus:pbx-bg-red-600 focus:pbx-text-white focus:dark:pbx-bg-red-700"}
                    onClick={(e) => stopPropagation(e, deleteAction)}>
                    <Trash className="pbx-mr-2 pbx-h-3.5 pbx-w-3.5" />
                    Delete
                    {/*<DropdownMenuShortcut>⌘⌫</DropdownMenuShortcut>*/}
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={(e) => stopPropagation(e, updatePasswordAction)}>
                    <Lock className="pbx-mr-2 pbx-h-3.5 pbx-w-3.5 pbx-text-muted-foreground/70" />
                    Update Password
                </DropdownMenuItem>
                <DropdownMenuItem onClick={(e) => stopPropagation(e, createAdminAction)}>
                    <UserPlus className="pbx-mr-2 pbx-h-3.5 pbx-w-3.5 pbx-text-muted-foreground/70" />
                    Create Admin User
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    )
}

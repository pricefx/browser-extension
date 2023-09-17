import { Archive, ArrowUpRight, Copy, Key, Lock, MoreHorizontal, Pen, Star, Trash, UserPlus } from "lucide-react"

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
                    className="flex h-8 w-8 p-0 hover:bg-slate-300 data-[state=open]:bg-muted hover:dark:bg-slate-700">
                    <MoreHorizontal className="h-4 w-4" />
                    <span className="sr-only">Open menu</span>
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={(e) => stopPropagation(e, doLoginAction)}>
                    <ArrowUpRight className="mr-2 h-3.5 w-3.5 text-muted-foreground/70" />
                    Log In
                </DropdownMenuItem>
                <DropdownMenuItem onClick={(e) => stopPropagation(e, passwordToClipboardAction)}>
                    <Key className="mr-2 h-3.5 w-3.5 text-muted-foreground/70" />
                    Copy Password
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={(e) => stopPropagation(e, editAction)}>
                    <Pen className="mr-2 h-3.5 w-3.5 text-muted-foreground/70" />
                    Edit
                </DropdownMenuItem>
                <DropdownMenuItem onClick={(e) => stopPropagation(e, duplicateAction)}>
                    <Copy className="mr-2 h-3.5 w-3.5 text-muted-foreground/70" />
                    Duplicate
                </DropdownMenuItem>
                <DropdownMenuItem onClick={(e) => stopPropagation(e, favouriteAction)}>
                    <Star className="mr-2 h-3.5 w-3.5 text-muted-foreground/70" />
                    {item.isFavourite ? "Unfavorite" : "Favorite"}
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={(e) => stopPropagation(e, archiveAction)}>
                    <Archive className="mr-2 h-3.5 w-3.5 text-muted-foreground/70" />
                    Archive
                </DropdownMenuItem>
                <DropdownMenuItem
                    className={"text-red-500 focus:bg-red-600 focus:text-white focus:dark:bg-red-700"}
                    onClick={(e) => stopPropagation(e, deleteAction)}>
                    <Trash className="mr-2 h-3.5 w-3.5" />
                    Delete
                    {/*<DropdownMenuShortcut>⌘⌫</DropdownMenuShortcut>*/}
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={(e) => stopPropagation(e, updatePasswordAction)}>
                    <Lock className="mr-2 h-3.5 w-3.5 text-muted-foreground/70" />
                    Update Password
                </DropdownMenuItem>
                <DropdownMenuItem onClick={(e) => stopPropagation(e, createAdminAction)}>
                    <UserPlus className="mr-2 h-3.5 w-3.5 text-muted-foreground/70" />
                    Create Admin User
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    )
}

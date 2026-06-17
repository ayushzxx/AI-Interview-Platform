"use client"
import { Button } from "@/components/ui/button"
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from "@/components/ui/sidebar"
import { Plus } from "lucide-react"
import Image from "next/image"
import { SideBarOptions } from "@/services/Constants"
import Link from "next/link"
import { usePathname } from "next/navigation"


export function AppSidebar() {

    const path = usePathname();

    return (
        <Sidebar className={'min-h-screen text-white  !border-r-0'} >
            <SidebarHeader className='flex items-center bg-[#1D1D1D] text-white border-0'>
                <Image src={'/logo.png'} alt="logo" width={200} height={100} className="w-[50px] h-[50px]" />
                {/* <p className="w-[50px] h-[50px]">Logo</p> */}
                <Button className="w-full mt-5"><Plus />Create New Interview</Button>
            </SidebarHeader>
            <SidebarContent className="bg-[#1D1D1D] text-white" >
                <SidebarGroup>

                    <SidebarMenu>
                        {SideBarOptions.map((option, index) => (
                            <SidebarMenuItem key={index} className='p-1'>
                                <SidebarMenuButton asChild className={`p-5 ${path === option.path && "bg-blue-50"}`}>
                                    <Link href={option.path}>
                                        <option.icon className={`${path === option.path && "text-blue-500"}`} />
                                        <span className={`text-[16px] ${path === option.path && "text-blue-500 font-medium"}`}>{option.name}</span>
                                    </Link>
                                </SidebarMenuButton>
                            </SidebarMenuItem>
                        ))}
                    </SidebarMenu>

                </SidebarGroup>
            </SidebarContent>
            <SidebarFooter className="p-0 m-0 border-0 " />
        </Sidebar>
    )
}
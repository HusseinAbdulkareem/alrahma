// import { AppSidebar } from "@/components/Sidebar/app-sidebar";
// import { Moon, Sun } from "lucide-react";
// import { useTheme } from "@/components/Sidebar/theme-provider.jsx";
// import {
//   Breadcrumb,
//   BreadcrumbItem,
//   BreadcrumbLink,
//   BreadcrumbList,
//   BreadcrumbPage,
//   BreadcrumbSeparator,
// } from "@/components/ui/breadcrumb";
// import { Separator } from "@/components/ui/separator";
// import {
//   SidebarInset,
//   SidebarProvider,
//   SidebarTrigger,
// } from "@/components/ui/sidebar";
// export default function SideBar({ children }) {
//   const { theme, setTheme } = useTheme();

//   return (
//     <SidebarProvider>
//       <AppSidebar side="left" />
//       <SidebarInset>
//         <header className="flex fixed h-16 shrink-0 items-center gap-2 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12">
//           <div className="flex items-center gap-2 px-4">
//             {/* Theme toggle  */}
//             <div className="flex items-center gap-1 rounded-lg bg-muted p-1">
//               <button
//                 className={`rounded-md p-2 transition-colors ${
//                   theme === "light"
//                     ? "bg-background shadow-sm"
//                     : "hover:bg-background"
//                 }`}
//                 onClick={() => setTheme("light")}
//               >
//                 <Sun className="h-4 w-4" />
//               </button>
//               <button
//                 className={`rounded-md p-2 transition-colors ${
//                   theme === "dark"
//                     ? "bg-background shadow-sm"
//                     : "hover:bg-background"
//                 }`}
//                 onClick={() => setTheme("dark")}
//               >
//                 <Moon className="h-4 w-4" />
//               </button>
//             </div>

//             <SidebarTrigger className="-ml-1" />
//             <Separator
//               orientation="vertical"
//               className="mr-2 data-[orientation=vertical]:h-4"
//             />
//             <Breadcrumb>
//               <BreadcrumbList>
//                 <BreadcrumbItem className="hidden md:block">
//                   <BreadcrumbLink href="#">
//                     Building Your Application
//                   </BreadcrumbLink>
//                 </BreadcrumbItem>
//                 <BreadcrumbSeparator className="hidden md:block" />
//                 <BreadcrumbItem>
//                   <BreadcrumbPage>Data Fetching</BreadcrumbPage>
//                 </BreadcrumbItem>
//               </BreadcrumbList>
//             </Breadcrumb>
//           </div>
//         </header>
//         <div className="  flex fixed border-b border-gray-400"></div>

//         <div className="flex-1 overflow-auto">{children}</div>
//       </SidebarInset>
//     </SidebarProvider>
//   );
// }
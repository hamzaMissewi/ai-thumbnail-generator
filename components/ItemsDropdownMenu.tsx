import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ChevronDown } from "lucide-react";
import { IconType } from "react-icons";
import { CiLink } from "react-icons/ci";

export function ItemsDropdownMenu({
  menuText = "Links",
  showIcon = true,
  menuItems,
}: {
  menuText?: string;
  showIcon?: boolean;
  menuItems: {
    id?: number;
    link: string;
    icon?: IconType;
    title: string;
  }[];
}) {
  return (
    <>
      {/* Mobile/Tablet: Dropdown Menu */}
      <div className="xl:hidden">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              size="sm"
              variant="outline"
              className="bg-base-200 border-base-300 hover:bg-base-300 hover:text-text-primary"
            >
              {showIcon && (
                <span className="mr-2 flex items-center">
                  <CiLink size={16} />
                </span>
              )}
              <span className="text-sm font-semibold">{menuText}</span>
              <ChevronDown className="h-4 w-4 ml-2" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className="z-[999] max-h-[80vh] w-48 space-y-1 p-2 bg-base-200 border-base-300"
            align="end"
            sideOffset={8}
          >
            {menuItems.map((item, index) => {
              const IconComponent = item.icon;
              return (
                <DropdownMenuItem
                  key={index}
                  // className="flex cursor-pointer items-center gap-2 rounded-md p-2 transition-colors hover:bg-base-300 hover:text-brand-primary text-text-primary"
                  className="flex cursor-pointer items-center gap-2 rounded-md p-2 transition-colors hover:bg-base-300 hover:text-white text-text-primary"
                  onClick={() => window.open(item.link, "_blank")}
                >
                  {IconComponent && (
                    <span className="h-4 w-4 flex items-center">
                      <IconComponent size={16} />
                    </span>
                  )}
                  <span>{item.title}</span>
                </DropdownMenuItem>
              );
            })}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Desktop: Horizontal Buttons */}
      <div className="hidden xl:flex items-center gap-2">
        {menuItems.map((item, index) => {
          const IconComponent = item.icon;
          return (
            <Button
              key={index}
              size="sm"
              variant="outline"
              className="bg-base-200 border-base-300 text-text-primary hover:bg-base-300 hover:text-brand-primary transition-colors"
              onClick={() => window.open(item.link, "_blank")}
            >
              {IconComponent && (
                <span className="mr-2 flex items-center">
                  <IconComponent size={16} />
                </span>
              )}
              <span className="text-sm font-semibold">{item.title}</span>
            </Button>
          );
        })}
      </div>
    </>
  );
}

import * as React from "react"

import { cn } from "@/lib/utils"

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={`
            w-full px-4 py-2 
            bg-orange-50/25  hover:ring-4 hover:ring-orange-200/50
            border-2 rounded-lg
            text-orange-900 placeholder-orange-800
            transition-all duration-200
            focus:outline-none ${className}
            disabled:opacity-50 disabled:cursor-not-allowed
            
              focus:border-orange-500
              
                
                border-orange-300 hover:border-orange-400
            }
          `}
      {...props}
    />
  )
}

export { Textarea }

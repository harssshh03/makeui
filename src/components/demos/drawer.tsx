"use client";

import { Drawer, DrawerClose, DrawerContent, DrawerDescription, DrawerHeader, DrawerTitle, DrawerTrigger } from "@/components/ui/drawer";
import { Btn, field } from "@/components/ui/kit";

export default function Demo() {
  return (
    <Drawer>
      <DrawerTrigger render={<Btn tone="solid" />}>Invite someone</DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Invite to Spring catalogue</DrawerTitle>
          <DrawerDescription>They get an email with a link. Pull the panel away when you are done.</DrawerDescription>
        </DrawerHeader>
        <div className="flex flex-col gap-3 px-6 pb-8">
          <input type="email" aria-label="Email" placeholder="name@company.com" className={field} />
          <div className="flex justify-end gap-2">
            <DrawerClose render={<Btn />}>Cancel</DrawerClose>
            <DrawerClose render={<Btn tone="solid" />}>Send invite</DrawerClose>
          </div>
        </div>
      </DrawerContent>
    </Drawer>
  );
}

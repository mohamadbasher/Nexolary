"use client";

import type { DemoId } from "@/content/catalog";
import type { DemoViewProps } from "./views/common";
import B2BDemo from "./views/B2BDemo";
import RestaurantDemo from "./views/RestaurantDemo";
import ShopDemo from "./views/ShopDemo";
import ErpDemo from "./views/ErpDemo";
import CrmDemo from "./views/CrmDemo";
import BookingDemo from "./views/BookingDemo";
import FieldDemo from "./views/FieldDemo";
import AssistantDemo from "./views/AssistantDemo";

const VIEWS: Record<DemoId, (p: DemoViewProps) => React.ReactNode> = {
  b2b: B2BDemo, restaurant: RestaurantDemo, shop: ShopDemo, erp: ErpDemo,
  crm: CrmDemo, booking: BookingDemo, field: FieldDemo, assistant: AssistantDemo,
};

export default function DemoView(p: DemoViewProps & { id: DemoId }) {
  const V = VIEWS[p.id];
  return <V locale={p.locale} t={p.t} cta={p.cta} service={p.service} />;
}

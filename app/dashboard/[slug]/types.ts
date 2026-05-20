export type Client = {
  id: string;
  business_name: string;
  slug: string;
  owner_phone: string | null;
  review_link: string | null;
};

export type Interaction = {
  id: string;
  client_id: string;
  customer_name: string | null;
  customer_phone: string | null;
  customer_area: string | null;
  complaint_text: string | null;
  conv_status: string | null;
  created_at: string;
};

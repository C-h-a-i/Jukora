CREATE OR REPLACE FUNCTION public.submit_subscription_payment(_utr text, _screenshot_path text)
 RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
declare p public.profiles;
begin
  if auth.uid() is null then raise exception 'Not signed in'; end if;
  if length(trim(coalesce(_screenshot_path,''))) = 0 or split_part(_screenshot_path,'/',1) <> auth.uid()::text then
    raise exception 'Please upload your payment screenshot';
  end if;
  select * into p from public.profiles where id = auth.uid();
  insert into public.subscription_payments (user_id, user_name, user_email, utr, screenshot_path)
    values (auth.uid(), p.full_name, p.email, coalesce(trim(_utr),''), _screenshot_path);
  update public.subscriptions set status = 'pending', pending_until = now() + interval '48 hours', notice = null, updated_at = now()
    where user_id = auth.uid();
end $function$;
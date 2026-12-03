-- Phase 3 template application: snapshot + replace project files atomically.
-- Run after supabase/schema.sql has been applied.
create or replace function public.apply_project_template(target_project uuid, template_label text, template_files jsonb)
returns jsonb language plpgsql security invoker set search_path = '' as $$
declare current_user_id uuid := auth.uid(); snapshot jsonb; saved_version_id uuid; saved_version_time timestamptz; file_count integer; total_size bigint;
begin
  if current_user_id is null then raise exception 'authentication required'; end if;
  if not exists (select 1 from public.projects p where p.id=target_project and p.user_id=current_user_id) then raise exception 'project not found or not authorized'; end if;
  if jsonb_typeof(template_files) <> 'array' then raise exception 'template files must be an array'; end if;
  select count(*), coalesce(sum(char_length(coalesce(item->>'content',''))),0) into file_count,total_size from jsonb_array_elements(template_files) as elements(item);
  if file_count < 1 or file_count > 30 or total_size > 500000 then raise exception 'template size is outside allowed limits'; end if;
  if exists(select 1 from jsonb_array_elements(template_files) as elements(item) where jsonb_typeof(item)<>'object' or coalesce(item->>'path','') !~ '^[A-Za-z0-9_.-]{1,100}$' or position('..' in coalesce(item->>'path',''))>0 or char_length(coalesce(item->>'content',''))>200000) then raise exception 'template contains an invalid project file'; end if;
  if (select count(distinct item->>'path') from jsonb_array_elements(template_files) as elements(item)) <> file_count then raise exception 'template contains duplicate paths'; end if;
  select coalesce(jsonb_agg(jsonb_build_object('path',f.path,'content',f.content) order by f.path),'[]'::jsonb) into snapshot from public.project_files f where f.project_id=target_project and f.user_id=current_user_id;
  insert into public.project_versions(project_id,user_id,label,snapshot) values(target_project,current_user_id,left(coalesce(nullif(trim(template_label),''),'پیش از اعمال قالب'),80),snapshot) returning id,created_at into saved_version_id,saved_version_time;
  delete from public.project_files f where f.project_id=target_project and f.user_id=current_user_id;
  insert into public.project_files(project_id,user_id,path,content) select target_project,current_user_id,item->>'path',item->>'content' from jsonb_array_elements(template_files) as elements(item);
  update public.projects set updated_at=now() where id=target_project and user_id=current_user_id;
  return jsonb_build_object('id',saved_version_id,'created_at',saved_version_time);
end; $$;
revoke all on function public.apply_project_template(uuid,text,jsonb) from public;
grant execute on function public.apply_project_template(uuid,text,jsonb) to authenticated;

-- Full-score exams unlock the new Leader Certificate without staff intervention.
create or replace function private.issue_perfect_exam_certificate()
returns trigger language plpgsql security definer set search_path=public,private,pg_temp as $$
declare v_student_name text; v_course_title text; v_code text; v_id uuid;
begin
 if new.submitted_at is null or new.max_score is null or new.max_score<=0 or new.score is null or new.score<new.max_score then return new; end if;
 if exists(select 1 from public.academy_certificates c where c.exam_attempt_id=new.id) then return new; end if;
 select full_name into v_student_name from public.academy_profiles where id=new.student_id;
 select title into v_course_title from public.courses where id=new.course_id;
 v_code := 'ADEL-LEADER-'||upper(substr(replace(gen_random_uuid()::text,'-',''),1,8));
 insert into public.academy_certificates(student_id,course_id,title,certificate_code,issued_by,exam_attempt_id,score,max_score,design_theme)
 values(new.student_id,new.course_id,'شهادة القائد · '||coalesce(new.title,'اختبار أكاديمي'),v_code,null,new.id,new.score,new.max_score,'noir-gold')
 on conflict (exam_attempt_id) where exam_attempt_id is not null do nothing returning id into v_id;
 if v_id is not null then
   insert into public.academy_notifications(user_id,title,body,notification_type)
   values(new.student_id,'شهادة القائد اتفتحت!','حققت الدرجة الكاملة في اختبار '||coalesce(new.title,'الأكاديمية')||'. شهادة القائد جاهزة في قسم إنجازاتك.','certificate_awarded');
 end if;
 return new;
end; $$;
revoke all on function private.issue_perfect_exam_certificate() from public,anon,authenticated;

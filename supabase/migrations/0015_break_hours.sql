-- Update thrift room hours to snack break & lunch break only
update public.upscycle_schools
set thrift_room_hours = 'Mon–Fri: 10:10–10:30 AM & 1:10–1:50 PM'
where slug = 'upscycle-campus';

update public.upscycle_platform_settings
set setting_value = jsonb_set(setting_value, '{hours}', '"Mon–Fri: 10:10–10:30 AM & 1:10–1:50 PM"')
where setting_key = 'thrift_room_info';

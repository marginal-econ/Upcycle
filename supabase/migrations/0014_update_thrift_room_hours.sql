-- Update thrift room hours to Mon–Fri, 9:00 AM – 2:30 PM
update public.upscycle_schools
set thrift_room_hours = 'Mon–Fri, 9:00 AM – 2:30 PM'
where slug = 'upscycle-campus';

update public.upscycle_platform_settings
set setting_value = jsonb_set(setting_value, '{hours}', '"Mon–Fri, 9:00 AM – 2:30 PM"')
where setting_key = 'thrift_room_info';

-- A touch key may send uppercase ASCII without a physical Shift modifier.
-- Route it through the normal speller; physical Shift+A-H still select candidates.
return function(key, env)
    if key.modifier ~= 0 or key.keycode < 65 or key.keycode > 90 then return 2 end
    if env.engine.context:get_option("ascii_mode") then return 2 end
    local lower = KeyEvent(string.char(key.keycode + 32))
    return env.engine:process_key(lower) and 1 or 2
end

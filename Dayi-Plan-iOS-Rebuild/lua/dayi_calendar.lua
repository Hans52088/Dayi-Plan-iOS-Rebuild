-- Accept the existing skin's double-grave date command outside the Dayi alphabet.
local accepted, noop = 1, 2
local prefix = "``/"
local next_part = { ["`"] = { grave = "`" }, ["``"] = { slash = "/" },
    [prefix] = { ["0"] = "0", ["1"] = "1" }, [prefix .. "1"] = { ["0"] = "0" } }

local function is_category(input)
    return input:match("^``/0[1-9]$") ~= nil or input == prefix .. "10"
end

local function processor(key, env)
    if key:release() then return noop end
    local context = env.engine.context
    local input = context.input
    if input ~= "" and input:sub(1, 1) ~= "`" then return noop end
    if context:get_option("ascii_mode") then return noop end
    local event = key:repr()
    if input == "" then
        if event ~= "grave" then return noop end
        context:push_input("`")
        return accepted
    end

    local complete = is_category(input)
    local next_key = next_part[input]
    if not complete and not next_key and input ~= prefix .. "0" then return noop end
    if event == "Escape" or event == "BackSpace" then
        context:clear()
        return accepted
    end
    local part = next_key and next_key[event]
    if input == prefix .. "0" and event:match("^[1-9]$") then part = event end
    if part then
        context:push_input(part)
        return accepted
    end

    if complete then
        if event == "grave" then
            context.input = "`"
            return accepted
        end
        if event == "Return" then
            local candidate = context:get_selected_candidate()
            if candidate then env.engine:commit_text(candidate.text) end
            context:clear()
            return accepted
        end
        if event == "space" or event:match("^[A-H]$") or event == "Tab" or
            event == "Shift+Tab" or event == "Up" or event == "Down" or
            event == "Left" or event == "Right" or event == "Page_Up" or
            event == "Page_Down" or event == "Shift+Up" or event == "Shift+Down" then
            return noop
        end
    end

    context:clear()
    if input == "`" or input == "``" then
        local mark = context:get_option("full_shape") and "｀" or "`"
        env.engine:commit_text(mark:rep(#input))
        if event == "space" or event == "Return" then return accepted end
    end
    return noop
end

local function segmentor(segmentation, env)
    local input = env.engine.context.input
    if not next_part[input] and input ~= prefix .. "0" and not is_category(input) then return true end
    local segment = Segment(0, #input)
    segment.tags = { dayi_calendar = true }
    segmentation:add_segment(segment)
    return false
end

local function translator(input, segment, env)
    if segment:has_tag("dayi_calendar") and is_category(input) then
        require("liu_datetime")(input, segment, env)
    end
end

local function init(env)
    env.calendar_selection = env.engine.context.select_notifier:connect(function(context)
        -- The continuous editor leaves a confirmed choice in the composition.
        -- Commit only a date selection, without changing the editor's normal behavior.
        if is_category(context.input) and not context:has_menu() then context:commit() end
    end)
end

local function fini(env)
    env.calendar_selection:disconnect()
end

return { processor = { init = init, func = processor, fini = fini },
    segmentor = segmentor, translator = translator }

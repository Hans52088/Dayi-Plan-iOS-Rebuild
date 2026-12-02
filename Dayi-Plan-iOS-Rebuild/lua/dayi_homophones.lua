local accepted, noop = 1, 2
local lookup_property = "dayi_homophones"

local function load_groups()
    local file = io.open(rime_api.get_user_data_dir() .. "/dayi_homophones.txt", "r")
    local by_character = {}
    if not file then return by_character end
    for line in file:lines() do
        local group = {}
        for character in line:gmatch("%S+") do
            group[#group + 1] = character
        end
        for _, character in ipairs(group) do
            local groups = by_character[character] or {}
            groups[#groups + 1] = group
            by_character[character] = groups
        end
    end
    file:close()
    return by_character
end

local groups
local function get_groups(character)
    if not groups then groups = load_groups() end
    return groups[character]
end

local function active_lookup(context)
    local input, character, legacy = (context:get_property(lookup_property) or "")
        :match("^([^\t]+)\t([^\t]+)\t([01])$")
    if input == context.input then return character, legacy == "1" end
end

local function processor(key, env)
    if key:release() then return noop end
    local context = env.engine.context
    local event = key:repr()
    local trigger = event == "Control+apostrophe" or event == "apostrophe"
    local character, legacy = active_lookup(context)
    if character then
        if event == "space" or event == "Tab" or event == "Shift+Tab" or
            event == "Up" or event == "Down" or event == "Left" or event == "Right" or
            event == "Page_Up" or event == "Page_Down" or event:match("^[A-H]$") then
            return noop
        end
        context:set_property(lookup_property, "")
        if trigger or event == "Escape" or event == "BackSpace" then
            if legacy then context:pop_input(1) end
            context:refresh_non_confirmed_composition()
            return accepted
        end
        if legacy and event == "Return" then context:pop_input(1) end
        return noop
    end

    if (context:get_property(lookup_property) or "") ~= "" then
        context:set_property(lookup_property, "")
    end
    if not trigger or context.input == "" or context:get_option("ascii_mode") or
        context.caret_pos ~= #context.input then
        return noop
    end
    local candidate = context:get_selected_candidate()
    if not candidate then return noop end
    local original = candidate:get_genuine()
    if utf8.len(original.text) ~= 1 or original.start ~= 0 or original._end ~= #context.input or
        not get_groups(original.text) then
        return noop
    end

    -- Preserve the apostrophe separator if someone continues typing in fluency mode.
    legacy = event == "apostrophe" and
        (env.engine.schema.config:get_string("speller/delimiter") or ""):find("'", 1, true) ~= nil
    local input = context.input .. (legacy and "'" or "")
    context:set_property(lookup_property, input .. "\t" .. original.text .. "\t" .. (legacy and "1" or "0"))
    if legacy then context:push_input("'") end
    context:refresh_non_confirmed_composition()
    return accepted
end

local function filter(input, env)
    local context = env.engine.context
    -- The calendar menu shares this filter so normal roots use the original engine pipeline.
    local code = context.input
    if code:match("^``/%d?%d?$") then
        local segment = context.composition:back()
        if segment and segment.start == 0 and segment._end == #code then
            require("liu_datetime")(code, segment, env)
            return
        end
    end
    local source = active_lookup(context)
    if not source then
        for candidate in input:iter() do yield(candidate) end
        return
    end
    local seen, count = {[source] = true}, 0
    for _, group in ipairs(get_groups(source)) do
        for _, character in ipairs(group) do
            if not seen[character] then
                seen[character] = true
                yield(Candidate("dayi_homophone", 0, #context.input, character, "同音：" .. source))
                count = count + 1
                if count == 50 then return end
            end
        end
    end
end

return {processor = processor, filter = filter}

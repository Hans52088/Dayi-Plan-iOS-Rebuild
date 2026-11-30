local function load_lexicon()
    local lexicon = {}
    local path = rime_api.get_user_data_dir() .. "/dayi_zh_to_en.tsv"
    local file = io.open(path, "r")
    if not file then return lexicon end

    for line in file:lines() do
        local chinese, translations = line:match("^([^#\t]+)\t([^\r]+)")
        if chinese then
            local entries = {}
            for english in translations:gmatch("[^\t]+") do
                entries[#entries + 1] = english
            end
            lexicon[chinese] = entries
        end
    end
    file:close()
    return lexicon
end

local function add_translations(input, env)
    local context = env.engine.context
    local enabled = context:get_option("zh_to_en") and not context:get_option("ascii_mode")
    if not enabled or context.input == "" then
        for candidate in input:iter() do yield(candidate) end
        return
    end

    if not env.lexicon then env.lexicon = load_lexicon() end
    local emitted, seen = 0, {}
    local input_end = #context.input
    for candidate in input:iter() do
        yield(candidate)
        if emitted < 6 and candidate._end == input_end then
            local original = candidate:get_genuine()
            local kind = original.type
            local lookup = kind == "table" or kind == "user_table" or kind == "sentence"
            local translations = lookup and env.lexicon[original.text]
            if translations then
                for i = 1, math.min(#translations, 3) do
                    local english = translations[i]
                    if not seen[english] then
                        seen[english] = true
                        emitted = emitted + 1
                        yield(Candidate("dayi_zh_to_en", candidate.start, candidate._end, english, "英"))
                        if emitted == 6 then break end
                    end
                end
            end
        end
    end
end

return add_translations

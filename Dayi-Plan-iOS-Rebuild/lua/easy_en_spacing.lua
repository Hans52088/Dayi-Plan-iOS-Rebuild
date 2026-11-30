-- Preserve the space after a selected English word without using WordNinja.
local function add_space(input)
    for candidate in input:iter() do
        if candidate.type == "table" or candidate.type == "user_table"
            or candidate.type == "completion" or candidate.type == "uniquified" then
            yield(ShadowCandidate(candidate, candidate.type, candidate.text .. " ", candidate.comment))
        else
            yield(candidate)
        end
    end
end

return add_space

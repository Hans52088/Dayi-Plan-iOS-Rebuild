-- Only an explicit calendar command loads the calendar and lunar tables.
return function(input, segment, env)
    if input == "``/" or input:match("^``/%d%d$") then
        require("liu_datetime")(input, segment, env)
    end
end

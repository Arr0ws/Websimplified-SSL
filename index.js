import {
    write_line,
    append_line,
    sort_line,
    insert_line,
    conditional_line,
    loops_line,
    variables_line,
    click_line,
    function_line,
} from "./code.js";

let input = document.getElementById("noteArea");
let text_style = document.querySelector(".text");
let id_list = document.getElementById("id_list");
let web_area = document.getElementById("web_area");
let input_script = document.getElementById("noteArea_script");

const memory = {};

input_script.addEventListener("keydown", (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key === "8") {
        event.preventDefault();
        try {
            const allLines = input_script.value.split("\n");
            allLines.forEach((line) => {
                let currentLine = line.trim();

                if (!currentLine) return;

                if (currentLine.startsWith("#")) {
                    return;
                }

                if (currentLine.startsWith("write ")) {
                    write_line(currentLine, memory);
                }

                if (currentLine.startsWith("sort ")) {
                    sort_line(currentLine, memory);
                }

                if (currentLine.startsWith("insertText ")) {
                    insert_line(currentLine, memory);
                }

                if (currentLine.startsWith("if ")) {
                    conditional_line(currentLine, memory);
                }

                if (currentLine.startsWith("repeat ")) {
                    loops_line(currentLine, memory);
                }

                if (currentLine.startsWith("clicking ")) {
                    click_line(currentLine, memory);
                }

                if (currentLine.startsWith("function ")) {
                    function_line(currentLine, memory, id_list);
                }

                if (currentLine.startsWith("append ")) {
                    append_line(currentLine, memory);
                }

                if (currentLine.startsWith("box ")) {
                    variables_line(currentLine, memory, id_list);
                }

                if (currentLine.endsWith("()")) {
                    const funcName = currentLine.replace("()", "").trim();
                    if (typeof memory[funcName] === "function") {
                        memory[funcName]();
                    }
                }
            });
        } catch (error) {
            alert("Oh shoot there's an error! try checking the code mmmkay? ");
        }
    }
});

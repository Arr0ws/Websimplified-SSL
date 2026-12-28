let web_area = document.getElementById("web_area");

export function write_line(currentLine, memory) {
    let messageContent = currentLine.replace("write ", "");
    messageContent = messageContent.replace(/multiply by/g, "*");
    messageContent = messageContent.replace(/plus/g, "+");
    const exec = `with(memory) { return ${messageContent}; }`;
    const run = new Function("memory", exec);
    alert(run(memory));
}

export function append_line(currentLine, memory) {
    const elementVarName = currentLine.replace("append ", "").trim();
    const exec = `with(memory) { return ${elementVarName}; }`;
    const run = new Function("memory", exec);
    const elementToAppend = run(memory);
    if (
        elementToAppend instanceof HTMLElement ||
        elementToAppend instanceof Node
    ) {
        web_area.appendChild(elementToAppend);
    } else {
        alert("Oh shoot there's an error! try checking the code mmmkay? ");
    }
}

export function click_line(currentLine, memory) {
    const messageContent = currentLine.replace("clicking ", "").trim();
    const parts = messageContent.split("will");
    if (parts.length === 2) {
        let variable_name = parts[0].trim();
        let value = parts[1].trim();

        let element = memory[variable_name];
        if (element) {
            element.onclick = () => {
                if (value.startsWith("write ")) {
                    let messageContent = value.replace("write ", "");

                    messageContent = messageContent.replace(
                        /multiply by/g,
                        "*",
                    );

                    messageContent = messageContent.replace(/plus/g, "+");

                    const execWrite = `with(memory) { return ${messageContent}; }`;

                    const runWrite = new Function("memory", execWrite);

                    alert(runWrite(memory));
                } else {
                    const exec = `with(memory) { return ${variable_name}.onclick = () => {${value};} }`;
                    const run = new Function("memory", exec);
                    memory[variable_name] = run(memory);
                }
            };
        }
    }
}

export function insert_line(currentLine, memory) {
    const messageContent = currentLine.replace("insertText ", "").trim();
    const parts = messageContent.split("holds");
    if (parts.length === 2) {
        let variable_name = parts[0].trim();
        let value = parts[1].trim();

        const exec = `with(memory) { return ${variable_name}.textContent = ${value}; }`;
        const run = new Function("memory", exec);
        run(memory);
    }
}

export function sort_line(currentLine, memory) {
    let messageContent = currentLine.replace("sort ", "");
    const exec = `with(memory) { return ${messageContent}.sort((a, b) => a - b); }`;
    const run = new Function("memory", exec);
    run(memory);
}

export function function_line(currentLine, memory, id_list) {
    const messageContent = currentLine.replace("function ", "").trim();
    const parts = messageContent.split("does");
    if (parts.length === 2) {
        let funcName = parts[0].trim();
        let funcBody = parts[1].trim();
        if (funcBody.startsWith("{") && funcBody.endsWith("}")) {
            funcBody = funcBody.slice(1, -1).trim();
        }
        funcBody = funcBody.replace(/\|/g, ";");
        const statements = funcBody
            .split(";")
            .map((s) => s.trim())
            .filter((s) => s.length > 0);

        const processed = statements.map((stmt) => {
            if (stmt.startsWith("append ")) {
                const elementVarName = stmt.replace("append ", "").trim();
                return `document.body.appendChild(${elementVarName})`;
            }
            if (stmt.startsWith("box ")) {
                const messageContent = stmt.replace("box ", "").trim();
                const parts = messageContent.split("holds");
                if (parts.length === 2) {
                    let variable_name = parts[0].trim();
                    let value = parts[1].trim();
                    if (value === "create.text()") {
                        memory[variable_name] = document.createElement("p");
                        let user = prompt("enter the text");
                        if (user) {
                            memory[variable_name].textContent = user;
                            let id_paragraph = prompt("insert ID");
                            if (id_paragraph) {
                                memory[variable_name].id = id_paragraph;
                                let id_list_p = document.createElement("li");
                                id_list_p.textContent = id_paragraph;
                                id_list.appendChild(id_list_p);
                            }
                        }
                    } else if (value === "create.button()") {
                        memory[variable_name] =
                            document.createElement("button");
                        let user = prompt("enter the placeholder name");
                        if (user) {
                            const lineBreak = document.createElement("br");
                            document.body.appendChild(lineBreak);
                            memory[variable_name].textContent = user;
                            let id_button = prompt("insert ID");
                            if (id_button) {
                                memory[variable_name].id = id_button;
                                let id_list_button =
                                    document.createElement("li");
                                id_list_button.textContent = id_button;
                                id_list.appendChild(id_list_button);
                            }
                        }
                    } else if (value.startsWith("sort ")) {
                        let messageContent = value.replace("sort ", "");
                        const exec = `with(memory) { return ${messageContent}.sort((a, b) => a - b); }`;
                        const run = new Function("memory", exec);
                    } else {
                        const exec = `with(memory) { return ${value}; }`;
                        const run = new Function("memory", exec);
                        memory[variable_name] = run(memory);
                    }
                }
                return "";
            }
            if (stmt.startsWith("write ")) {
                let elementVarName = stmt.replace("write ", "").trim();
                elementVarName = elementVarName.replace(/multiply by/g, "*");
                elementVarName = elementVarName.replace(/plus/g, "+");
                return `alert(${elementVarName})`;
            }
            if (stmt.startsWith("create.text()")) {
                const tempElement_p = document.createElement("p");
                let user = prompt("enter the text");
                if (user) {
                    tempElement_p.textContent = user;
                    let id_paragraph = prompt("insert ID");
                    if (id_paragraph) {
                        tempElement_p.id = id_paragraph;
                        let id_list_p = document.createElement("li");
                        id_list_p.textContent = id_paragraph;
                        id_list.appendChild(id_list_p);
                    }
                }
                const runtimeKey = `_func_ret_${funcName}`;
                memory[runtimeKey] = tempElement_p;
                return `return memory["${runtimeKey}"]`;
            }

            return stmt;
        });
        funcBody = processed.join(";\n");
        const exec = `with(memory) { ${funcBody}; }`;
        memory[funcName] = new Function("memory", exec).bind(null, memory);
    }
}

export function loops_line(currentLine, memory) {
    const messageContent = currentLine.replace("repeat ", "").trim();

    const parts = messageContent.split("does");

    if (parts.length === 2) {
        let loopHeader = parts[0].trim();
        let loopBody = parts[1].trim();
        let startIndex = "0";

        let endCondition = "";

        if (loopBody.startsWith("{") && loopBody.endsWith("}")) {
            loopBody = loopBody.slice(1, -1).trim();
        }

        if (loopBody.startsWith("write ")) {
            let elementVarName = loopBody.replace("write ", "").trim();
            elementVarName = elementVarName.replace(/multiply by/g, "*");
            elementVarName = elementVarName.replace(/plus/g, "+");
            loopBody = `alert(${elementVarName})`;
        }

        if (loopHeader.endsWith("times")) {
            const iterations = loopHeader.replace("times", "").trim();
            endCondition = `let i = 1; i <= ${iterations}; i++`;
            loopBody = `let element = i;\n${loopBody}`;
        } else {
            if (loopHeader.includes("starting at")) {
                const headerParts = loopHeader.split("starting at");
                loopHeader = headerParts[0].trim();
                startIndex = headerParts[1].trim();
            }
            let loopName = loopHeader;
            endCondition = `let i = ${startIndex}; i < ${loopName}.length; i++`;
            loopBody = `let element = ${loopName}[i];\n${loopBody}`;
        }

        const exec = `
        
             with(memory) {
                for (${endCondition}) {
                    ${loopBody}
                }
            }
        `;
        const run = new Function("memory", exec);
        run(memory);
    }
}

export function conditional_line(currentLine, memory) {
    let condition = currentLine
        .slice(currentLine.indexOf("(") + 1, currentLine.indexOf(")"))
        .trim();
    let afterParentheses = currentLine
        .slice(currentLine.indexOf(")") + 1)
        .trim();
    if (
        !afterParentheses.startsWith("do ") ||
        afterParentheses.replace("do ", "").trim() === ""
    ) {
        alert("Oh shoot there's an error! try checking the code mmmkay? ");
        return;
    }
    let action = afterParentheses.replace("do ", "").trim();
    const execCondition = `with(memory) { return ${condition}; }`;
    const runCondition = new Function("memory", execCondition);
    let isTrue = runCondition(memory);

    if (isTrue) {
        if (action.startsWith("write ")) {
            let messageContent = action.replace("write ", "");
            messageContent = messageContent.replace(/multiply by/g, "*");
            messageContent = messageContent.replace(/plus/g, "+");
            const execWrite = `with(memory) { return ${messageContent}; }`;
            const runWrite = new Function("memory", execWrite);
            alert(runWrite(memory));
        } else {
            memory[action] = true;
        }
    }
}

export function variables_line(currentLine, memory, id_list) {
    const messageContent = currentLine.replace("box ", "").trim();
    const parts = messageContent.split("holds");
    if (parts.length === 2) {
        let variable_name = parts[0].trim();
        let value = parts[1].trim();
        if (value === "create.text()") {
            memory[variable_name] = document.createElement("p");

            let user = prompt("enter the text");

            if (user) {
                memory[variable_name].textContent = user;
                let id_paragraph = prompt("insert ID");
                if (id_paragraph) {
                    memory[variable_name].id = id_paragraph;
                    let id_list_p = document.createElement("li");
                    id_list_p.textContent = id_paragraph;
                    id_list.appendChild(id_list_p);
                }
            }
        } else if (value === "create.button()") {
            memory[variable_name] = document.createElement("button");
            let user = prompt("enter the placeholder name");
            if (user) {
                const lineBreak = document.createElement("br");
                document.body.appendChild(lineBreak);
                memory[variable_name].textContent = user;
                let id_button = prompt("insert ID");
                if (id_button) {
                    memory[variable_name].id = id_button;
                    let id_list_button = document.createElement("li");
                    id_list_button.textContent = id_button;
                    id_list.appendChild(id_list_button);
                }
            }
        } else if (value.startsWith("sort ")) {
            let messageContent = value.replace("sort ", "");
            const exec = `with(memory) { return ${messageContent}.sort((a, b) => a - b); }`;
            const run = new Function("memory", exec);
        } else {
            const exec = `with(memory) { return ${value}; }`;
            const run = new Function("memory", exec);
            memory[variable_name] = run(memory);
        }
    }
}

import { cloneTemplate } from "../lib/utils.js";

/**
 * Инициализирует таблицу и вызывает коллбэк при любых изменениях и нажатиях на кнопки
 *
 * @param {Object} settings
 * @param {(action: HTMLButtonElement | undefined) => void} onAction
 * @returns {{container: Node, elements: *, render: render}}
 */
export function initTable(settings, onAction) {
    const { tableTemplate, rowTemplate, before, after } = settings;
    const root = cloneTemplate(tableTemplate);

    // @todo: #1.2 —  вывести дополнительные шаблоны до и после таблицы
    before.reverse().forEach((name) => {
        root[name] = cloneTemplate(name);
        root.container.prepend(root[name].container);
    });

    after.forEach((name) => {
        root[name] = cloneTemplate(name);
        root.container.append(root[name].container);
    });

    // @todo: #1.3 —  обработать события и вызвать onAction()
    root.container.addEventListener('change', (e) => {
        onAction();
    });
    root.container.addEventListener('reset', (e) => {
        setTimeout(onAction);
    });
    root.container.addEventListener('submit', (e) => {
        e.preventDefault();
        onAction(e.submitter);
    });

    const render = (data) => {
        // @todo: #1.1 — преобразовать данные в массив строк на основе шаблона rowTemplate
        const nextRows = data.map(item => {
            const row = cloneTemplate(rowTemplate);
            const rowElements = row.elements;
            Object.keys(item).forEach(key => {
                const rowElement = rowElements[key];
                if (rowElement) {
                    if (rowElement.localName === "input" || rowElement.localName === "select") {
                        rowElement.value = item[key];
                    } else {
                        rowElement.textContent = item[key];
                    }
                }
            });
            return row.container;
        });
        root.elements.rows.replaceChildren(...nextRows);
    }

    return { ...root, render };
}
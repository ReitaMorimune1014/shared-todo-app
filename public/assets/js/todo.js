const openButton = document.getElementById('open-modal');
const createModal = document.getElementById('todo-modal');
/**
 * CSRFトークンを、送信のたびに取り出す。
 * FuelPHP はトークンを1回チェックするごとに作り直し、新しい値を
 * fuel_csrf_token の Cookie に入れる。ページを開いたときの値（meta タグ）を
 * 使い回すと、2回目以降の Ajax がトークン不一致になるため、Cookie から読む。
 */
function getCsrfToken() {
    const match = document.cookie.match(/(?:^|;\s*)fuel_csrf_token=([^;]*)/);

    if (match) {
        return decodeURIComponent(match[1]);
    }

    return document
        .querySelector('meta[name="csrf-token"]')
        .getAttribute('content');
}

if (openButton) {

    openButton.addEventListener('click', () => {

        createModal.classList.remove('hidden');

    });

}

if (createModal) {

    createModal.addEventListener('click', (event) => {

        if (event.target === createModal) {

            createModal.classList.add('hidden');

        }

    });

}

const editButtons = document.querySelectorAll('[data-modal]');

editButtons.forEach((button) => {

    button.addEventListener('click', () => {

        const modalId = button.dataset.modal;

        const editModal = document.getElementById(modalId);

        if (editModal) {

            editModal.classList.remove('hidden');

        }

    });

});

const editModals = document.querySelectorAll('[id^="edit-modal-"]');

editModals.forEach((editModal) => {

    editModal.addEventListener('click', (event) => {

        if (event.target === editModal) {

            editModal.classList.add('hidden');

        }

    });

});

function createTodo(todo) {

    return {

        id: todo.id,

        title: ko.observable(todo.title),

        description: ko.observable(todo.description),

        priority: ko.observable(todo.priority),

        status: ko.observable(todo.status),

        due_date: ko.observable(todo.due_date),

        creator_name: ko.observable(todo.creator_name)

    };

}

function TodoViewModel() {

    const self = this;

    self.editTodoId = ko.observable(null);

    self.editTodoTitle = ko.observable("");
    self.editTodoDescription = ko.observable("");
    self.editTodoPriority = ko.observable(2);
    self.editTodoStatus = ko.observable(0);
    self.editTodoDueDate = ko.observable("");

    self.todos = ko.observableArray(

        todosData.map((todo) => {

            return {

                id: todo.id,

                title: ko.observable(todo.title),

                description: ko.observable(todo.description),

                priority: ko.observable(todo.priority),

                status: ko.observable(todo.status),

                due_date: ko.observable(todo.due_date),

                creator_name: ko.observable(todo.creator_name)

            };

        })

    );
    self.showIncompleteOnly = ko.observable(false);

    self.filteredTodos = ko.computed(function () {

        if (!self.showIncompleteOnly()) {

            return self.todos();

        }

        return self.todos().filter(function (todo) {

            return Number(todo.status()) === 0;

        });

    });

    self.newTodoTitle = ko.observable("");
    self.newTodoDescription = ko.observable("");
    self.newTodoPriority = ko.observable(2);
    self.newTodoStatus = ko.observable(0);
    self.newTodoDueDate = ko.observable("");

    self.getPriorityLabel = function (priority) {

        priority = ko.unwrap(priority);

        return priorityLabels[priority] || priority;

    };

    self.getStatusLabel = function (status) {

        status = ko.unwrap(status);

        return statusLabels[status] || status;

    };

    self.getPriorityClass = function (priority) {

        priority = ko.unwrap(priority);

        if (priority === 1) {
            return 'todo-badge--low';
        }

        if (priority === 2) {
            return 'todo-badge--medium';
        }

        if (priority === 3) {
            return 'todo-badge--high';
        }

        return '';

    };

    self.getStatusClass = function (status) {

        status = ko.unwrap(status);

        return Number(status) === 1
            ? 'todo-badge--done'
            : 'todo-badge--undone';

    };

    self.addTodo = async function (formElement, event) {

        event.preventDefault();

        const title = self.newTodoTitle().trim();

        if (!title) {
            return;
        }

        try {

            const response = await fetch('/todo/ajax_create', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',

                },
                body: JSON.stringify({
                    csrf_token: getCsrfToken(),
                    title: title,
                    description: self.newTodoDescription(),
                    priority: self.newTodoPriority(),
                    status: self.newTodoStatus(),
                    due_date: self.newTodoDueDate(),
                    group_id: groupId
                })
            });

            const data = await response.json();

            if (!data.success) {
                alert(data.message)
                return
            }

            const newTodo = createTodo(data.todo);

            self.todos.push(newTodo);

            self.todos.sort((a, b) => {

                const priorityDiff =
                    Number(b.priority()) - Number(a.priority());

                if (priorityDiff !== 0) {

                    return priorityDiff;

                }

                const aDate = a.due_date() || '9999-12-31';
                const bDate = b.due_date() || '9999-12-31';

                return aDate.localeCompare(bDate);

            });


            self.newTodoTitle("");
            self.newTodoDescription("");
            self.newTodoPriority(2);
            self.newTodoStatus(0);
            self.newTodoDueDate("");

            createModal.classList.add('hidden');

        } catch (error) {

            console.error(error);

            alert('ToDo追加に失敗しました');

        }

    };

    self.deleteTodo = async function (todo) {

        if (!confirm('削除しますか？')) {
            return;
        }

        try {

            const response = await fetch('/todo/ajax_delete/' + todo.id, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    csrf_token: getCsrfToken()
                })
            });

            const data = await response.json();

            if (!data.success) {

                alert(data.message);

                return;

            }

            self.todos.remove(todo);

        } catch (error) {

            console.error(error);

            alert('削除に失敗しました');

        }

    };
    self.openEditModal = function (todo) {

        self.editTodoId(todo.id);

        self.editTodoTitle(ko.unwrap(todo.title));
        self.editTodoDescription(ko.unwrap(todo.description));

        self.editTodoPriority(
            ko.unwrap(todo.priority)
        );

        self.editTodoStatus(
            ko.unwrap(todo.status)
        );

        self.editTodoDueDate(
            ko.unwrap(todo.due_date)
        );

        document
            .getElementById('edit-modal')
            .classList
            .remove('hidden');

    };

    const editModal = document.getElementById('edit-modal');

    if (editModal) {

        editModal.addEventListener('click', (event) => {

            if (event.target === editModal) {

                editModal.classList.add('hidden');

            }

        });

    }

    self.toggleStatus = async function (todo) {

        const newStatus = Number(todo.status()) === 1 ? 0 : 1;

        try {

            const response = await fetch('/todo/ajax_update_status/' + todo.id, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    csrf_token: getCsrfToken(),
                    status: newStatus
                })
            });

            const data = await response.json();

            if (!data.success) {

                alert(data.message);

                return;

            }

            todo.status(newStatus);

        } catch (error) {

            console.error(error);

            alert('ステータス更新に失敗しました');

        }

    };

    self.updateTodo = async function () {

        try {

            const response = await fetch(
                '/todo/ajax_update/' + self.editTodoId(),
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',


                    },
                    body: JSON.stringify({
                        csrf_token: getCsrfToken(),
                        title: self.editTodoTitle(),
                        description: self.editTodoDescription(),
                        priority: self.editTodoPriority(),
                        status: self.editTodoStatus(),
                        due_date: self.editTodoDueDate()
                    })
                }
            );

            const data = await response.json();

            if (!data.success) {

                alert(data.message);

                return;

            }

            const todo = self.todos().find(
                (item) => item.id === self.editTodoId()
            );

            if (todo) {

                todo.title(self.editTodoTitle());
                todo.description(self.editTodoDescription());
                todo.priority(self.editTodoPriority());
                todo.status(self.editTodoStatus());
                todo.due_date(self.editTodoDueDate());

            }

            document
                .getElementById('edit-modal')
                .classList
                .add('hidden');

            self.todos.sort((a, b) => {

                const priorityDiff =
                    Number(b.priority()) - Number(a.priority());

                if (priorityDiff !== 0) {

                    return priorityDiff;

                }

                const aDate = a.due_date() || '9999-12-31';
                const bDate = b.due_date() || '9999-12-31';

                return aDate.localeCompare(bDate);

            });

        } catch (error) {

            console.error(error);

            alert('更新に失敗しました');

        }

    };

}

ko.applyBindings(new TodoViewModel());
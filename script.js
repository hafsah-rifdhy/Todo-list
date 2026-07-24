// ==============================
// GET HTML ELEMENTS
// ==============================

const taskInput = document.getElementById("taskInput");
const dueDate = document.getElementById("dueDate");
const priority = document.getElementById("priority");
const category = document.getElementById("category");

const addBtn = document.getElementById("addBtn");

const taskList = document.getElementById("taskList");

const searchInput = document.getElementById("searchInput");

const totalTasks = document.getElementById("totalTasks");
const completedTasks = document.getElementById("completedTasks");
const pendingTasks = document.getElementById("pendingTasks");

const progressFill = document.getElementById("progressFill");
const progressText = document.getElementById("progressText");

const emptyState = document.getElementById("emptyState");

const themeToggle = document.getElementById("themeToggle");

const clearCompleted = document.getElementById("clearCompleted");
const deleteAll = document.getElementById("deleteAll");

const toast = document.getElementById("toast");
const celebration = document.getElementById("celebration");

// ==============================
// VARIABLES
// ==============================

let tasks = [];

let currentFilter = "all";

// ==============================
// TODAY'S DATE
// ==============================

const todayDate = document.getElementById("todayDate");

todayDate.textContent =
    new Date().toLocaleDateString("en-GB", {

        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"

    });

// ==============================
// LOAD SAVED TASKS
// ==============================

function loadTasks(){

    const saved = localStorage.getItem("tasks");

    if(saved){

        tasks = JSON.parse(saved);

    }

    renderTasks();

}

loadTasks();

// ==============================
// SAVE TASKS
// ==============================

function saveTasks(){

    localStorage.setItem(

        "tasks",

        JSON.stringify(tasks)

    );

}

// ==============================
// ADD TASK
// ==============================

addBtn.addEventListener("click", addTask);

taskInput.addEventListener("keypress", function(e){

    if(e.key==="Enter"){

        addTask();

    }

});

function addTask(){

    const text = taskInput.value.trim();

    if(text===""){

        showToast("Please enter a task!");

        return;

    }

    const duplicate = tasks.find(task=>task.text.toLowerCase()===text.toLowerCase());

    if(duplicate){

        showToast("Task already exists!");

        return;

    }

    const task = {

        id:Date.now(),

        text:text,

        completed:false,

        priority:priority.value,

        category:category.value,

        dueDate:dueDate.value

    };

    tasks.push(task);

    saveTasks();

    renderTasks();

    showToast("Task Added!");

    taskInput.value="";

    dueDate.value="";

    priority.value="Low";

    category.value="Study";

}

// ==============================
// RENDER TASKS
// ==============================

function renderTasks(){

    taskList.innerHTML="";

    let filteredTasks = tasks;

    // FILTER

    if(currentFilter==="active"){

        filteredTasks = tasks.filter(task=>!task.completed);

    }

    if(currentFilter==="completed"){

        filteredTasks = tasks.filter(task=>task.completed);

    }

    // EMPTY STATE

    if(filteredTasks.length===0){

        emptyState.style.display="block";

    }

    else{

        emptyState.style.display="none";

    }

    filteredTasks.forEach(task=>{

        const li = document.createElement("li");

        if(task.completed){

            li.classList.add("completed");

        }

        li.innerHTML=`

        <div class="task-info">

            <div class="task-title">

                ${task.text}

            </div>

            <div class="badges">

                <span class="badge ${task.priority.toLowerCase()}">

                    ${task.priority}

                </span>

                <span class="badge category">

                    ${task.category}

                </span>

                ${
                    task.dueDate
                    ?
                    `<span class="badge date">

                        📅 ${task.dueDate}

                    </span>`
                    :
                    ""
                }

            </div>

        </div>

        <div class="task-buttons">

            <button
            class="complete"
            onclick="toggleTask(${task.id})">

            <i class="fa-solid fa-check"></i>

            </button>

            <button
            class="edit"
            onclick="editTask(${task.id})">

            <i class="fa-solid fa-pen"></i>

            </button>

            <button
            class="delete"
            onclick="deleteTask(${task.id})">

            <i class="fa-solid fa-trash"></i>

            </button>

        </div>

        `;

        taskList.appendChild(li);

    });

    updateStats();

}


// ==============================
// TOGGLE COMPLETE
// ==============================

function toggleTask(id){

    const task = tasks.find(task => task.id === id);

    if(!task) return;

    task.completed = !task.completed;

    saveTasks();

    renderTasks();

    if(task.completed){

        showToast("🎉 Task Completed!");

    }else{

        showToast("Task marked as Active");

    }

}

// ==============================
// DELETE TASK
// ==============================

function deleteTask(id){

    if(!confirm("Delete this task?")){

        return;

    }

    tasks = tasks.filter(task => task.id !== id);

    saveTasks();

    renderTasks();

    showToast("🗑 Task Deleted");

}

// ==============================
// EDIT TASK
// ==============================

function editTask(id){

    const task = tasks.find(task => task.id === id);

    if(!task) return;

    const updated = prompt("Edit Task", task.text);

    if(updated === null) return;

    if(updated.trim() === ""){

        showToast("Task cannot be empty!");

        return;

    }

    task.text = updated.trim();

    saveTasks();

    renderTasks();

    showToast("✏ Task Updated");

}

// ==============================
// UPDATE STATISTICS
// ==============================

function updateStats(){

    const total = tasks.length;

    const completed = tasks.filter(task => task.completed).length;

    const pending = total - completed;

    totalTasks.textContent = total;

    completedTasks.textContent = completed;

    pendingTasks.textContent = pending;

    updateProgress(total, completed);

}

// ==============================
// UPDATE PROGRESS BAR
// ==============================

function updateProgress(total, completed){

    let percent = 0;

    if(total > 0){

        percent = Math.round((completed / total) * 100);

    }

    progressFill.style.width = percent + "%";

    progressText.textContent = percent + "% Completed";

    checkCelebration(total, completed);

}

// ==============================
// CLEAR COMPLETED
// ==============================

clearCompleted.addEventListener("click", () => {

    const completed = tasks.filter(task => task.completed);

    if(completed.length === 0){

        showToast("No completed tasks!");

        return;

    }

    if(!confirm("Clear completed tasks?")){

        return;

    }

    tasks = tasks.filter(task => !task.completed);

    saveTasks();

    renderTasks();

    showToast("Completed Tasks Removed");

});

// ==============================
// DELETE ALL
// ==============================

deleteAll.addEventListener("click", () => {

    if(tasks.length === 0){

        showToast("Nothing to delete!");

        return;

    }

    if(!confirm("Delete ALL tasks?")){

        return;

    }

    tasks = [];

    saveTasks();

    renderTasks();

    showToast("All Tasks Deleted");

});

// ==============================
// TOAST NOTIFICATIONS
// ==============================

function showToast(message){

    toast.textContent = message;

    toast.classList.add("show");

    setTimeout(() => {

        toast.classList.remove("show");

    },2500);

}

// ==============================
// CELEBRATION
// ==============================

function checkCelebration(total, completed){

    if(total === 0){

        return;

    }

    if(total === completed){

        celebration.classList.add("show");

        setTimeout(()=>{

            celebration.classList.remove("show");

        },3500);

    }

}

// ==============================
// DARK MODE
// ==============================

const savedTheme = localStorage.getItem("theme");

if(savedTheme === "dark"){

    document.body.classList.add("dark");

    themeToggle.textContent = "☀️";

}else{

    themeToggle.textContent = "🌙";

}

themeToggle.addEventListener("click",()=>{

    document.body.classList.toggle("dark");

    if(document.body.classList.contains("dark")){

        localStorage.setItem("theme","dark");

        themeToggle.textContent="☀️";

    }else{

        localStorage.setItem("theme","light");

        themeToggle.textContent="🌙";

    }

});


// ==============================
// SEARCH
// ==============================

searchInput.addEventListener("input",()=>{

    const keyword = searchInput.value.toLowerCase();

    const items = document.querySelectorAll("#taskList li");

    items.forEach(item=>{

        const title = item.querySelector(".task-title").textContent.toLowerCase();

        if(title.includes(keyword)){

            item.style.display="flex";

        }else{

            item.style.display="none";

        }

    });

});


// ==============================
// FILTERS
// ==============================

const filterButtons = document.querySelectorAll(".filter");

filterButtons.forEach(button=>{

    button.addEventListener("click",()=>{

        filterButtons.forEach(btn=>{

            btn.classList.remove("active");

        });

        button.classList.add("active");

        currentFilter = button.dataset.filter;

        renderTasks();

    });

});


// ==============================
// SORT TASKS BY DUE DATE
// ==============================

tasks.sort((a,b)=>{

    if(a.dueDate==="" && b.dueDate==="") return 0;

    if(a.dueDate==="") return 1;

    if(b.dueDate==="") return -1;

    return new Date(a.dueDate)-new Date(b.dueDate);

});


// ==============================
// OVERDUE TASKS
// ==============================

function highlightOverdue(){

    const today = new Date();

    const items = document.querySelectorAll("#taskList li");

    items.forEach((item,index)=>{

        const task = tasks[index];

        if(!task.dueDate) return;

        const due = new Date(task.dueDate);

        if(due < today && !task.completed){

            item.style.borderLeft="6px solid #EF4444";

        }

    });

}


// ==============================
// AUTO UPDATE
// ==============================

const oldRender = renderTasks;

renderTasks = function(){

    oldRender();

    highlightOverdue();

};


// ==============================
// WELCOME MESSAGE
// ==============================

setTimeout(()=>{

    showToast("👋 Welcome Back!");

},700);


// ==============================
// FIRST LOAD
// ==============================

renderTasks();

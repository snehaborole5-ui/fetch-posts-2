const cl = console.log;

const spinner = document.getElementById('spinner');
const postGridContainer = document.getElementById('postGridContainer');
const postForm = document.getElementById('postForm');
const postTitle = document.getElementById('postTitle');
const userIdControl = document.getElementById('userId');
const postBody = document.getElementById('postBody');
const addPostBtn = document.getElementById('addPostBtn');
const updatePostBtn = document.getElementById('updatePostBtn');
const formTitle = document.getElementById('formTitle');

const BASE_URL = `https://promise-crud-sneha-b21-default-rtdb.asia-southeast1.firebasedatabase.app`;
const POST_URL = `${BASE_URL}/realposts.json`;

let postArr = [];

function snackbar(msg, icon) {
    Swal.fire({
        title: msg,
        icon: icon,
        showConfirmButton: true,
        confirmButtonText: "OK",
        confirmButtonColor: "#3085d6"
    });
}

function tooltip() {
    $(function () {
        $('[data-toggle="tooltip"]').tooltip({ trigger: 'hover' });
    });
}

function fetchPosts() {
    spinner.classList.remove('d-none');
    fetch('https://jsonplaceholder.typicode.com/posts')
    .then((res) => res.json())
    .then((data) => {
        if (data) {
            postArr = data.reverse().map(ele => {
                return {
                    id: String(ele.id),
                    title: ele.title,
                    body: ele.body,
                    userId: String((ele.userId % 10) || 10)
                };
            });
            createPostsGrid(postArr);
        } else {
            postGridContainer.innerHTML = '';
        }
    })
    .catch((err) => {
        snackbar(err.message, 'error');
    })
    .finally(() => {
        spinner.classList.add('d-none');
    });
}

fetchPosts();

function createPostsGrid(arr) {
    let result = ``;
    let totalItems = arr.length;
    
    arr.forEach((ele, index) => {
        result += `
            <div class="col-xl-3 col-md-4 col-sm-6 mb-4 post-card-item" id="${ele.id}">
                <div class="card h-100 shadow-sm">
                    <div class="card-header bg-dark text-white d-flex justify-content-between align-items-center">
                        <span class="badge badge-warning font-weight-bold card-index"># ${totalItems - index}</span>
                        <small class="text-light"><i class="fas fa-user mr-1"></i>User ${ele.userId}</small>
                    </div>
                    <div class="card-body">
                        <h6 class="card-title font-weight-bold text-primary post-card-title" 
                            style="cursor: pointer;" data-toggle="tooltip" title="Post Title: ${ele.title}">
                            ${ele.title}
                        </h6>
                        <p class="card-text text-muted small post-card-body-text mt-2">${ele.body}</p>
                    </div>
                    <div class="card-footer bg-light d-flex justify-content-end">
                        <button class="btn btn-sm btn-info mr-2 shadow-sm" onclick="onEdit('${ele.id}')" data-toggle="tooltip" title="Edit Post"><i class="fas fa-edit"></i> Edit</button>
                        <button class="btn btn-sm btn-danger shadow-sm" onclick="onRemove('${ele.id}')" data-toggle="tooltip" title="Remove Post"><i class="fas fa-trash-alt"></i> Delete</button>
                    </div>
                </div>
            </div>`;
    });
    postGridContainer.innerHTML = result;
    tooltip();
}

function onPostSubmit(ele) {
    ele.preventDefault();
    spinner.classList.remove('d-none');

    let newPost = {
        title: postTitle.value,
        body: postBody.value,
        userId: userIdControl.value
    };

    fetch(POST_URL, {
        method: 'POST',
        body: JSON.stringify(newPost),
        headers: {
            "Content-Type": "application/json"
        }
    })
    .then((res) => res.json())
    .then((data) => {
        newPost.id = data.name; 
        postArr.unshift(newPost);
        createNewPostCardUI(newPost);
    })
    .catch((err) => {
        snackbar(err.message, 'error');
    })
    .finally(() => {
        spinner.classList.add('d-none');
    });
}

function createNewPostCardUI(res) {
    let cardCol = document.createElement('div');
    cardCol.className = "col-xl-3 col-md-4 col-sm-6 mb-4 post-card-item";
    cardCol.id = res.id;

    cardCol.innerHTML = `
        <div class="card h-100 shadow-sm">
            <div class="card-header bg-dark text-white d-flex justify-content-between align-items-center">
                <span class="badge badge-warning font-weight-bold card-index"></span>
                <small class="text-light"><i class="fas fa-user mr-1"></i>User ${res.userId}</small>
            </div>
            <div class="card-body">
                <h6 class="card-title font-weight-bold text-primary post-card-title" 
                    style="cursor: pointer;" data-toggle="tooltip" title="Post Title: ${res.title}">
                    ${res.title}
                </h6>
                <p class="card-text text-muted small post-card-body-text mt-2">${res.body}</p>
            </div>
            <div class="card-footer bg-light d-flex justify-content-end">
                <button class="btn btn-sm btn-info mr-2 shadow-sm" onclick="onEdit('${res.id}')" data-toggle="tooltip" title="Edit Post"><i class="fas fa-edit"></i> Edit</button>
                <button class="btn btn-sm btn-danger shadow-sm" onclick="onRemove('${res.id}')" data-toggle="tooltip" title="Remove Post"><i class="fas fa-trash-alt"></i> Delete</button>
            </div>
        </div>`;

    postGridContainer.prepend(cardCol); 
    reIndexCards();

    postForm.reset();
    tooltip();
    snackbar(`The New Post with Id ${res.id} Is Added Successfully!!`, 'success');
}

function onEdit(id) {
    spinner.classList.remove('d-none');
    let editId = id;
    localStorage.setItem('EditId', editId);

    let localData = postArr.find(x => x.id == editId);

    if (localData && localData.id.includes('-')) {
        let editURl = `${BASE_URL}/realposts/${editId}.json`;
        fetch(editURl, {
            method: 'GET',
            headers: { "Content-Type": "application/json" }
        })
        .then((res) => res.json())
        .then((data) => {
            if (data) {
                postTitle.value = data.title || '';
                postBody.value = data.body || '';
                userIdControl.value = data.userId || '';
                setupEditUI();
            }
        })
        .catch(err => snackbar(err.message, 'error'))
        .finally(() => spinner.classList.add('d-none'));
    } else if (localData) {
        postTitle.value = localData.title || '';
        postBody.value = localData.body || '';
        userIdControl.value = localData.userId || '';
        setupEditUI();
        spinner.classList.add('d-none');
    } else {
        snackbar("Post data not found!", "error");
        spinner.classList.add('d-none');
    }
}

function setupEditUI() {
    addPostBtn.classList.add('d-none');
    updatePostBtn.classList.remove('d-none');
    formTitle.innerHTML = `<i class="fas fa-edit mr-1"></i> Update Post`;
    window.scrollTo({ top: 0, behavior: 'smooth' }); 
}

function onPostUpdate() {
    spinner.classList.remove('d-none');
    let updateId = localStorage.getItem('EditId');

    let updateObj = {
        title: postTitle.value,
        body: postBody.value,
        userId: userIdControl.value
    };

    if (updateId.includes('-')) {
        let updateUrl = `${BASE_URL}/realposts/${updateId}.json`;
        fetch(updateUrl, {
            method: 'PUT',
            body: JSON.stringify(updateObj),
            headers: { "Content-Type": "application/json" }
        })
        .then((res) => res.json())
        .then((data) => {
            data.id = updateId;
            updatePostCardUI(data);
        })
        .catch((err) => snackbar(err.message, 'error'))
        .finally(() => spinner.classList.add('d-none'));
    } else {
        updateObj.id = updateId;
        let index = postArr.findIndex(x => x.id == updateId);
        if (index !== -1) {
            postArr[index] = updateObj;
        }
        updatePostCardUI(updateObj);
        spinner.classList.add('d-none');
    }
}

function updatePostCardUI(res) {
    let cardCol = document.getElementById(res.id);
    if (cardCol) {
        let currentIndex = cardCol.querySelector('.card-index').innerText;

        cardCol.innerHTML = `
            <div class="card h-100 shadow-sm highlight-card">
                <div class="card-header bg-dark text-white d-flex justify-content-between align-items-center">
                    <span class="badge badge-warning font-weight-bold card-index">${currentIndex}</span>
                    <small class="text-light"><i class="fas fa-user mr-1"></i>User ${res.userId}</small>
                </div>
                <div class="card-body">
                    <h6 class="card-title font-weight-bold text-primary post-card-title" 
                        style="cursor: pointer;" data-toggle="tooltip" title="Post Title: ${res.title}">
                        ${res.title}
                    </h6>
                    <p class="card-text text-muted small post-card-body-text mt-2">${res.body}</p>
                </div>
                <div class="card-footer bg-light d-flex justify-content-end">
                    <button class="btn btn-sm btn-info mr-2 shadow-sm" onclick="onEdit('${res.id}')" data-toggle="tooltip" title="Edit Post"><i class="fas fa-edit"></i> Edit</button>
                    <button class="btn btn-sm btn-danger shadow-sm" onclick="onRemove('${res.id}')" data-toggle="tooltip" title="Remove Post"><i class="fas fa-trash-alt"></i> Delete</button>
                </div>
            </div>`;
            
        cardCol.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    resetForm();
    tooltip();
    snackbar(`The Post With Id ${res.id} Is Updated Successfully!!`, 'success');
}

function onRemove(id) {
    let removeId = id;
    localStorage.setItem('RemoveId', removeId);
    
    Swal.fire({
        title: `Are You Sure You Want To Remove Post With Id ${id} ?`,
        text: "You won't be able to revert this!",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#3085d6",
        cancelButtonColor: "#d33",
        confirmButtonText: "Yes, delete it!"
    })
    .then((result) => {
        if (result.isConfirmed) {
            spinner.classList.remove('d-none');
            if (removeId.includes('-')) {
                let removeURL = `${BASE_URL}/realposts/${removeId}.json`;
                fetch(removeURL, {
                    method: 'DELETE',
                    headers: { "Content-Type": 'application/json' }
                })
                .then(() => handleRemoveCardUI(removeId))
                .catch((err) => snackbar(err.message, 'error'))
                .finally(() => spinner.classList.add('d-none'));
            } else {
                handleRemoveCardUI(removeId);
                spinner.classList.add('d-none');
            }
        }
    });
}

function handleRemoveCardUI(id) {
    const targetElement = document.getElementById(id);
    if (targetElement) {
        $(targetElement).find('[data-toggle="tooltip"]').tooltip('dispose');
        targetElement.remove();
    }
    postArr = postArr.filter(x => x.id != id);
    reIndexCards();

    snackbar(`The Post With Id ${id} Is Removed !!`, 'success');
}

function reIndexCards() {
    let cardItems = postGridContainer.querySelectorAll('.post-card-item');
    let currentTotal = cardItems.length;
    cardItems.forEach((card, idx) => {
        let indexBadge = card.querySelector('.card-index');
        if(indexBadge) {
            indexBadge.innerText = "# " + (currentTotal - idx);
        }
    });
}

function resetForm() {
    postForm.reset();
    addPostBtn.classList.remove('d-none');
    updatePostBtn.classList.add('d-none');
    formTitle.innerHTML = `<i class="fas fa-plus-circle mr-1"></i> Post Form`;
}

postForm.addEventListener('submit', onPostSubmit);
updatePostBtn.addEventListener('click', onPostUpdate);
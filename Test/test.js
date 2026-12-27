// const detail = {
//     name: 'Khalifa',
//     demo: {
//         one: 1,
//         two: 2,
//         three: 3
//     }
// }
// function named() {
//     const {one: o,two,three} = detail.demo;
//     let num = `<p>${o}</p> <p>${two}</p> <p>${o}</p>`

//     return num;

// }

// const func = named();
// console.log(func);



// // named(7)

// // console.log(named(detail.demo.three));


// let div = document.querySelector('div');

const demo = [
    {
        id: 2025,
        name: 'PSG'
    },
    {
        id: 2024,
        name: 'Madrid'
    },
    {
        id: 2023,
        name: 'Man City'
    },
    {
        id: 2022,
        name: 'Madrid'
    },
    {
        id: 2021,
        name: 'Chelsea'
    }
]



const selected = demo.find(e=> e.id == 2029);
if (!selected) {
    console.log('Not exit');
}else{
    console.log(selected);
}

    




// document.querySelector('button').addEventListener('click',()=>{
//     const yearInput = document.querySelector('input');

//     // console.log(yearInput.value);
    

//     let findings = '';
//     demo.forEach((e)=>{
//         // console.log(e.id);
        
//         if (e.id == yearInput.value) {
//             findings = e;
//             // console.log(findings);
            
//         }
//     })

//     console.log(findings.name);

//     document.querySelector('p').innerHTML = findings.name;
    
// });


document.querySelector('button').addEventListener('click',()=>{
    const yearInput = document.querySelector('input');

    // console.log(yearInput.value);
    
    const findings = demo.find(e => e.id == yearInput.value);

    console.log(findings.name);
    

    // let findings = demo.find((e)=>{
    //     e.id == yearInput;
    //     console.log(findings);
        
        
    //     // if (e.id == yearInput.value) {
    //     //     findings = e;
    //     //     // console.log(findings);
            
    //     // }
    // })

    // console.log(findings.name);

    // document.querySelector('p').innerHTML = findings.name;
    
});

// function getTeam(year){
//     const teamYear = demo.find(e => e.id == year);

//     console.log(teamYear.name);
    
// }

// getTeam(2025);
let tog = 1
let rollingSound = new Audio('rpg-dice-rolling-95182.mp3')
let winSound = new Audio('winharpsichord-39642.mp3')

let p1sum = 0
let p2sum = 0
let isMoving = false // Lock to prevent multiple clicks

// Helper function to calculate coordinates based on sum
function getCoordinates(sum, correction) {
    let left, top;

    if (sum < 10) {
        left = `${(sum - 1) * 62}px`
        top = `${-0 * 62 - correction - 15}px`
    } else if (sum == 100) {
        left = `${(0) * 62}px`
        top = `${-9 * 62 - correction - 15}px` // 100 is at top left
    } else {
        let numarr = Array.from(String(sum))
        let n1 = parseInt(numarr[0]) // Tens
        let n2 = parseInt(numarr[1]) // Units

        if (n1 % 2 != 0) { // Odd tens (10-19, 30-39...)
            if (n2 == 0) {
                left = `${(9) * 62}px`
                top = `${(-n1 + 1) * 62 - correction - 15}px`
            } else {
                left = `${(9 - (n2 - 1)) * 62}px`
                top = `${-n1 * 62 - correction - 15}px`
            }
        } else { // Even tens (20-29, 40-49...)
            if (n2 == 0) {
                left = `${(0) * 62}px`
                top = `${(-n1 + 1) * 62 - correction - 15}px`
            } else {
                left = `${(n2 - 1) * 62}px`
                top = `${-n1 * 62 - correction - 15}px`
            }
        }
    }
    return { left, top }
}


async function play(player, psumName, correction, num) {
    let currentSum = (psumName == 'p1sum') ? p1sum : p2sum
    let targetSum = currentSum + num

    if (targetSum > 100) {
        // Can't move if > 100
        isMoving = false
        return
    }

    // 1. Animate One Box at a Time
    for (let s = currentSum + 1; s <= targetSum; s++) {
        let coords = getCoordinates(s, correction)
        let p = document.getElementById(`${player}`)

        p.style.transition = `linear all 0.2s`
        p.style.left = coords.left
        p.style.top = coords.top

        // Wait for animation to finish
        await new Promise(resolve => setTimeout(resolve, 300))
    }

    // 2. Update logic state to target
    let finalSum = targetSum

    // 3. Check for Snakes and Ladders
    let newSum = checkSnakesAndLadders(finalSum)

    // 4. If Snake/Ladder moved us, animate to destination
    if (newSum != finalSum) {
        finalSum = newSum
        let coords = getCoordinates(finalSum, correction)
        let p = document.getElementById(`${player}`)
        p.style.transition = `linear all 0.5s` // Slower for jump
        p.style.left = coords.left
        p.style.top = coords.top
        await new Promise(resolve => setTimeout(resolve, 500))
    }

    // 5. Update Global Variable
    if (psumName == 'p1sum') {
        p1sum = finalSum
    } else {
        p2sum = finalSum
    }

    // 6. Check Win
    if (finalSum == 100) {
        winSound.play()
        if (player == 'p1') {
            alert("Red Won !!")
        } else if (player == 'p2') {
            alert("Yellow Won !!")
        }
        location.reload()
    }

    isMoving = false
}

function checkSnakesAndLadders(sum) {
    // Ladders
    if (sum == 1) return 38
    if (sum == 4) return 14
    if (sum == 8) return 30
    if (sum == 21) return 42
    if (sum == 28) return 76
    if (sum == 32) return 10 // Snake? No 32->10 is snake.
    if (sum == 36) return 6 // Snake
    if (sum == 48) return 26 // Snake
    if (sum == 50) return 67
    if (sum == 62) return 18 // Snake
    if (sum == 71) return 92
    if (sum == 80) return 99
    if (sum == 88) return 24 // Snake
    if (sum == 95) return 56 // Snake
    if (sum == 97) return 78 // Snake

    return sum
}


document.getElementById("rollDiceButton").addEventListener("click", function () {
    if (isMoving) return // Prevent clicking while moving

    rollingSound.play()
    let num = Math.floor(Math.random() * (6 - 1 + 1) + 1)
    document.getElementById("dice").innerText = num

    isMoving = true // Lock

    if (tog % 2 != 0) {
        document.getElementById('tog').innerText = "Yellow's Turn "
        play('p1', 'p1sum', 0, num)
    } else if (tog % 2 == 0) {
        document.getElementById('tog').innerText = "Red's Turn  "
        play('p2', 'p2sum', 55, num)
    }

    tog = tog + 1
})
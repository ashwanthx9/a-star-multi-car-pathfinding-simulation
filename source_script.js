let cols, rows;
let w, h;
let grid;
let grassImage, streetImage;
let carImages = [];
let destinationImages = [];
let cars = [];
let destinations = [];
let currentCarIndex = 0;
const diagonal = false;

let buildingImages = [];

 audio = AB.backgroundMusic('/uploads/sandyaj/StreetSoundEffectHigh-quality.mp3');
 AB.standardAudioButtons(audio);

function preload() {
  // Load images for grass and street
  grassImage = loadImage('/uploads/sandyaj/grass3.jpg');
  streetImage = loadImage('/uploads/sandyaj/road.jpg');

  // Load building images
  buildingImages.push(loadImage('/uploads/sandyaj/house1.jpg'));
  buildingImages.push(loadImage('/uploads/sandyaj/house2.jpg'));
  buildingImages.push(loadImage('/uploads/sandyaj/house3.jpg'));
  buildingImages.push(loadImage('/uploads/sandyaj/house4.jpg'));
  buildingImages.push(loadImage('/uploads/sandyaj/house6.jpg'));
  buildingImages.push(loadImage('/uploads/sandyaj/house7.jpg'));
  buildingImages.push(loadImage('/uploads/sandyaj/house7again.jpg'));
  buildingImages.push(loadImage('/uploads/sandyaj/house8.jpg'));
  buildingImages.push(loadImage('/uploads/sandyaj/house8again.jpg'));
  buildingImages.push(loadImage('/uploads/sandyaj/house9.jpg'));
  buildingImages.push(loadImage('/uploads/sandyaj/house10.jpg'));
  buildingImages.push(loadImage('/uploads/sandyaj/house12.jpg'));
  buildingImages.push(loadImage('/uploads/sandyaj/grocery.jpg'));
  buildingImages.push(loadImage('/uploads/sandyaj/groceryagain.jpg'));
  buildingImages.push(loadImage('/uploads/sandyaj/church.jpg'));
  buildingImages.push(loadImage('/uploads/sandyaj/pharmacy.jpg'));
  buildingImages.push(loadImage('/uploads/sandyaj/hospital.jpg'));
  buildingImages.push(loadImage('/uploads/sandyaj/hospitalagain.jpg'));
  buildingImages.push(loadImage('/uploads/sandyaj/botique.jpg'));
  buildingImages.push(loadImage('/uploads/sandyaj/botiqueagain.jpg'));
  buildingImages.push(loadImage('/uploads/sandyaj/theatre.jpg'));
  buildingImages.push(loadImage('/uploads/sandyaj/theatreagain.jpg'));
  buildingImages.push(loadImage('/uploads/sandyaj/house5again.jpg'));
  buildingImages.push(loadImage('/uploads/sandyaj/house6again.jpg'));
  buildingImages.push(loadImage('/uploads/sandyaj/house3again.jpg'));
  buildingImages.push(loadImage('/uploads/sandyaj/house2again.jpg'));
  buildingImages.push(loadImage('/uploads/sandyaj/house12again.jpg'));
  buildingImages.push(loadImage('/uploads/sandyaj/house13again.jpg'));
  buildingImages.push(loadImage('/uploads/sandyaj/restaurantagain.jpg'));
  // Load car and destination images
  carImages.push(loadImage('/uploads/sandyaj/GreenCar.jpg'));
  carImages.push(loadImage('/uploads/sandyaj/BlueCar.jpg'));
  carImages.push(loadImage('/uploads/sandyaj/YellowCar.jpg'));
  carImages.push(loadImage('/uploads/sandyaj/RedCar.jpg'));

  destinationImages.push(loadImage('/uploads/sandyaj/GreenDestination.png'));
  destinationImages.push(loadImage('/uploads/sandyaj/BlueDestination.png'));
  destinationImages.push(loadImage('/uploads/sandyaj/YellowDestination.png'));
  destinationImages.push(loadImage('/uploads/sandyaj/RedDestination.png'));
}

function Spot(i, j) {
  this.i = i;
  this.j = j;
  this.f = 0;
  this.g = 0;
  this.h = 0;
  this.neighbors = [];
  this.previous = undefined;
  this.wall = false;
  this.buildingImage = null; // Store the building image if it’s a wall

  this.show = function(col) {
    if (this.wall) {
      if (this.buildingImage) {
        image(this.buildingImage, this.i * w, this.j * h, w, h); // Display building image
      } else {
        image(grassImage, this.i * w, this.j * h, w, h); // Default to grass for extra walls
      }
    } else {
      image(streetImage, this.i * w, this.j * h, w, h); // Display road for non-wall cells
      if (col) {
        fill(col);
        rect(this.i * w, this.j * h, w, h);
      }
    }
  };

  this.addNeighbors = function(grid) {
    let i = this.i;
    let j = this.j;
    if (i < cols - 1) this.neighbors.push(grid[i + 1][j]);
    if (i > 0) this.neighbors.push(grid[i - 1][j]);
    if (j < rows - 1) this.neighbors.push(grid[i][j + 1]);
    if (j > 0) this.neighbors.push(grid[i][j - 1]);
    if (diagonal) {
      if (i > 0 && j > 0) this.neighbors.push(grid[i - 1][j - 1]);
      if (i < cols - 1 && j > 0) this.neighbors.push(grid[i + 1][j - 1]);
      if (i > 0 && j < rows - 1) this.neighbors.push(grid[i - 1][j + 1]);
      if (i < cols - 1 && j < rows - 1) this.neighbors.push(grid[i + 1][j + 1]);
    }
  };
}

function setup() {
  createCanvas(975, 700);

  let maxCellSize = Math.floor(random(60, 70));
  cols = Math.floor(width / maxCellSize);
  rows = Math.floor(height / maxCellSize);
  w = width / cols;
  h = height / rows;
  w = h = min(w, h);

  grid = [];
  cars = [];
  destinations = [];

  // Initialize grid with Spot objects
  for (let i = 0; i < cols; i++) {
    grid[i] = new Array(rows);
    for (let j = 0; j < rows; j++) {
      grid[i][j] = new Spot(i, j);
    }
  }

  // Shuffle building images and place each one on a higher number of cells
  let shuffledBuildings = shuffleArray([...buildingImages]);
  let buildingCount = Math.floor(cols * rows * 0.4); 
  let placedBuildings = 0;

  while (placedBuildings < buildingCount && placedBuildings < shuffledBuildings.length) {
    let x = Math.floor(random(cols));
    let y = Math.floor(random(rows));
    let spot = grid[x][y];

    if (!spot.wall) {
      spot.wall = true;
      spot.buildingImage = shuffledBuildings[placedBuildings % shuffledBuildings.length];
      placedBuildings++;
    }
  }

  // Set additional walls with grass on a lower percentage of cells
  for (let i = 0; i < cols; i++) {
    for (let j = 0; j < rows; j++) {
      if (!grid[i][j].wall && random(1) < 0.10) { // Only 10% for grass walls
        grid[i][j].wall = true;
        grid[i][j].buildingImage = grassImage;
      }
    }
  }

  // Set neighbors for each cell
  for (let i = 0; i < cols; i++) {
    for (let j = 0; j < rows; j++) {
      grid[i][j].addNeighbors(grid);
    }
  }


  let carColors = ['green', 'blue', 'yellow', 'red'];

  let carCount = 0;
  while (carCount < 4) {
    let startX, startY, destX, destY;
    let uniqueStart = false;

    while (!uniqueStart) {
      startX = Math.floor(Math.random() * cols);
      startY = Math.floor(Math.random() * rows);
      if (!grid[startX][startY].wall && !isStartPositionTaken(startX, startY)) {
        uniqueStart = true;
      }
    }

    let car = { x: startX, y: startY, color: carColors[carCount], path: [], destinationReached: false };
    cars.push(car);

    let uniqueDestination = false;
    let validPathFound = false;

    while (!uniqueDestination || !validPathFound) {
      destX = Math.floor(Math.random() * cols);
      destY = Math.floor(Math.random() * rows);

      if (!grid[destX][destY].wall && (destX !== startX || destY !== startY) && !isDestinationTaken(destX, destY)) {
        uniqueDestination = true;

        let start = grid[startX][startY];
        let end = grid[destX][destY];
        let testPath = aStarPathfinding(start, end);

        if (testPath.length > 0) {
          validPathFound = true;
        }
      }
    }

    destinations.push({ x: destX, y: destY, color: carColors[carCount] });
    carCount++;
  }

  frameRate(6);
}

// Utility function to shuffle an array
function shuffleArray(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}



function isStartPositionTaken(x, y) {
  for (let car of cars) {
    if (car.x === x && car.y === y) {
      return true;
    }
  }
  return false;
}

function isDestinationTaken(x, y) {
  for (let destination of destinations) {
    if (destination.x === x && destination.y === y) {
      return true;
    }
  }
  return false;
}



function aStarPathfinding(start, end) {
  clearPathfindingData(grid);

  let openSet = [];
  let closedSet = new Set();
  openSet.push(start);
  let path = [];

  while (openSet.length > 0) {
    let winner = 0;
    for (let i = 0; i < openSet.length; i++) {
      if (openSet[i].f < openSet[winner].f) {
        winner = i;
      }
    }

    let current = openSet[winner];

    if (current.i === end.i && current.j === end.j) {
      let temp = current;
      while (temp) {
        path.push(temp);
        temp = temp.previous;
      }
      return path.reverse();
    }

    openSet.splice(winner, 1);
    closedSet.add(current);

    let neighbors = current.neighbors;
    for (let neighbor of neighbors) {
      if (closedSet.has(neighbor) || neighbor.wall || isCarOnCell(neighbor, currentCarIndex)) {
        continue;
      }

      let tempG = current.g + heuristic(current, neighbor);
      let newPath = false;
      if (!openSet.includes(neighbor)) {
        openSet.push(neighbor);
        newPath = true;
      } else if (tempG < neighbor.g) {
        newPath = true;
      }

      if (newPath) {
        neighbor.g = tempG;
        neighbor.h = heuristic(neighbor, end);
        neighbor.f = neighbor.g + neighbor.h;
        neighbor.previous = current;
      }
    }
  }

  return path;
}

function heuristic(a, b) {
  return dist(a.i, a.j, b.i, b.j); // Euclidean distance as heuristic
}

// Custom implementation by Sandya and Ashwanth begins here

function clearPathfindingData(grid) {
  for (let i = 0; i < grid.length; i++) {
    for (let j = 0; j < grid[i].length; j++) {
      let spot = grid[i][j];
      spot.previous = null;
      spot.g = 0;
      spot.f = 0;
      spot.h = 0;
    }
  }
}

function isCarOnCell(cell, currentCarIndex) {
  for (let i = 0; i < cars.length; i++) {
    if (i !== currentCarIndex) {
      let car = cars[i];
      if (car.x === cell.i && car.y === cell.j) {
        return true;
      }
    }
  }
  return false;
}




function isCarWithinThreeStepsAhead(car, path, currentCarIndex) // Check if a car is within three steps ahead in the path
{
  for (let i = 0; i < cars.length; i++) {
    if (i !== currentCarIndex) {
      let otherCar = cars[i];
      for (let step = 0; step < 3 && step < path.length; step++) {
        if (otherCar.x === path[step].i && otherCar.y === path[step].j) {
          return true; // Another car is within two steps ahead
        }
      }
    }
  }
  return false;
}


function draw() {
  drawGrid();
  drawCarsAndDestinations();

  let car = cars[currentCarIndex];
  if (!car.destinationReached) {
    if (car.path.length > 0) {
      let nextStep = car.path[0];
      if (!isCarOnCell(nextStep, currentCarIndex) && !isCarWithinThreeStepsAhead(car, car.path, currentCarIndex)) {
        car.path.shift();
        car.x = nextStep.i;
        car.y = nextStep.j;

        let dest = destinations[currentCarIndex];
        if (car.x === dest.x && car.y === dest.y) {
          car.destinationReached = true;
          console.log(`Car ${currentCarIndex} reached its destination.`);
        }
      } else {
        console.log(`Car ${currentCarIndex} blocked or car within two steps, attempting to recalculate path.`);
        clearPathfindingData(grid);
        let start = grid[car.x][car.y];
        let end = grid[destinations[currentCarIndex].x][destinations[currentCarIndex].y];
        let newPath = aStarPathfinding(start, end);

        if (newPath.length > 0) {
          car.path = newPath;
          let immediateNextStep = car.path.shift();
          car.x = immediateNextStep.i;
          car.y = immediateNextStep.j;
        } else {
          console.log(`Car ${currentCarIndex} could not find a path, skipping turn.`);
        }
      }
    } else {
      clearPathfindingData(grid);
      let start = grid[car.x][car.y];
      let end = grid[destinations[currentCarIndex].x][destinations[currentCarIndex].y];
      car.path = aStarPathfinding(start, end);
    }
  }

  currentCarIndex = (currentCarIndex + 1) % cars.length;

  for (let i = 0; i < cars.length; i++) {
    let path = cars[i].path;
    stroke(cars[i].color); // Use each car's color for its path
    strokeWeight(3);
    noFill();
    beginShape();
    for (let node of path) {
      vertex(node.i * w + w / 2, node.j * h + h / 2);
    }
    endShape();
  }
}



function drawCarsAndDestinations() {
  noStroke();
  for (let i = 0; i < cars.length; i++) {
    let car = cars[i];
    let destination = destinations[i];
    image(carImages[i], car.x * w, car.y * h, w, h);
    image(destinationImages[i], destination.x * w + w / 2, destination.y * h + h / 2, w * 0.6, h * 0.6);
  }
}

function drawGrid() {
  background(255);
  for (let i = 0; i < cols; i++) {
    for (let j = 0; j < rows; j++) {
      grid[i][j].show();
    }
  }
}

// Waiting until document has loaded
window.onload = () => {

  // Load the car dataset
  d3.csv("cars.csv").then(data => {

    //Print the total number of cars
    console.log("Total cars:", data.length);

    //Check horsepower range
    const horsepowers=data.map(car=>+car["Horsepower(HP)"]);
    console.log("Minimum horsepower:", d3.min(horsepowers));
    console.log("Maximum horsepower:", d3.max(horsepowers));

    //Check city MPG range
    const cityMPGs=data.map(car=>+car["City Miles Per Gallon"]);
    console.log("Minimum city MPG:", d3.min(cityMPGs));
    console.log("Maximum city MPG:", d3.max(cityMPGs));

    //Check all car types
    const carTypes=[...new Set(data.map(car=>car.Type))];
    console.log("Car types:", carTypes);

    //Check price range
    const prices=data.map(car=>+car["Retail Price"]);
    console.log("Minimum price:", d3.min(prices));
    console.log("Maximum price", d3.max(prices));

    //Find cars with unusually high City MPG
    const suspiciousCars=data.filter(car=>
      +car["City Miles Per Gallon"]>70
    );
    console.log("Cars with City MPG above 70:", suspiciousCars);

    //Exclude invalid City MPG values
    const validCars=data.filter(car=>
      +car["City Miles Per Gallon"]<=70
    );

    
    //Create an SVG canvas
    const svg=d3.select("body")
      .append("svg")
      .attr("width", 750)
      .attr("height", 400);

    //Create a panel for car details
    const details=d3.select("body")
      .append("div")
      .attr("id","car-details")
      .style("margin","20px")
      .style("padding","15px")
      .style("border","1px solid #ccc")
      .style("width","300px")
      .style("font-family","Arial")
      .html("<p>Click a data point to view car details.</p>");

    //Create X Scale
    const xScale=d3.scaleLinear()
      .domain([0,500])
      .range([50,550]);

    //Create Y scale
    const yScale=d3.scaleLinear()
      .domain([0,70])
      .range([350,50]);

    //Create color scale
    const colorScale=d3.scaleOrdinal()
      .domain(["Sedan", "SUV", "Sports Car", "Wagon", "Minivan"])
      .range(["#0077B6", "#00B4D8", "#90BE6D", "#F9C74F", "#F9844A"]);

    //Creat size scale for retail price
    const sizeScale=d3.scaleSqrt()
      .domain([10000, 200000])
      .range([3,12]);

    //Create X axis
    const xAxis=d3.axisBottom(xScale);
    svg.append("g")
      .attr("transform", "translate(0,350)")
      .call(xAxis);
    
    //Create Y axis
    const yAxis=d3.axisLeft(yScale);
    svg.append("g")
      .attr("transform", "translate(50,0)")
      .call(yAxis);

    //X axis label
    svg.append("text")
      .attr("x",300)
      .attr("y",390)
      .attr("text-anchor", "middle")
      .text("Horsepower(HP)");

    //Y axis label
    svg.append("text")
      .attr("transform", "translate(15,200) rotate(-90)")
      .attr("text-anchor", "middle")
      .text("City Miles Per Gallon (MPG)");

    //Create legend
    const legend=svg.append("g")
      .attr("transform", "translate(590,100)");
      legend.append("text")
        .attr("x", 0)
       .attr("y", -20)
       .text("Car Type")
       .style("font-size", "14px");
    carTypes.forEach((type,i)=>{

      //Draw color circle
      legend.append("circle")
        .attr("cx",0)
        .attr("cy",i*25)
        .attr("r", 6)
        .attr("fill", colorScale(type));

      //Add type name
      legend.append("text")
        .attr("x", 15)
        .attr("y", i*25+4)
        .text(type)
        .style("font-size", "12px");
    });

    //Retail Price size legend
    const sizeLegend=svg.append("g")
      .attr("transform", "translate(590,260)");
    const priceValues=[10000, 50000, 100000, 200000];
    sizeLegend.append("text")
      .attr("x", 0)
      .attr("y", -20)
      .text("Retail Price ($)")
      .style("font-size", "14px");
    priceValues.forEach((price, i)=>{
      sizeLegend.append("circle")
        .attr("cx", 0)
        .attr("cy", i*30)
        .attr("r", sizeScale(price))
        .attr("fill", "gray")
       
      sizeLegend.append("text")
        .attr("x", 20)
        .attr("y", i*30+4)
        .text("$"+price.toLocaleString("en-US"))
        .style("font-size", "12px");
    })

    //Draw valid car as circles
    validCars.forEach(car => {

      //Get the data of the current car
      const horsepower = +car["Horsepower(HP)"];
      const cityMPG = +car["City Miles Per Gallon"];

      //Draw one circle for this car
     svg.append("circle")
        .datum(car)
        .attr("class","car-dot")
        .attr("cx", xScale(horsepower))
        .attr("cy",yScale(cityMPG))
        .attr("r", sizeScale(+car["Retail Price"]))
        .attr("fill", colorScale(car.Type))
        .attr("opacity", 0.5)
        .attr("stroke","black")
        .attr("stroke-width",1)
        .attr("stroke-opacity",0.8)
        .on("click",function(){
        
        //Reset all circles to their original appearance
        svg.selectAll(".car-dot")
          .attr("opacity",0.5)
          .attr("stroke","black")
          .attr("stroke-width",1)
          .attr("stroke-opacity",0.8);

        //Highlight the selected circle
        d3.select(this)
          .attr("opacity",1)
          .attr("stroke", "red")
          .attr("stroke-width",4)
          .attr("stroke-opacity",1);
         
        //Show the car details in the details panel
        details.html(`
          <h3>${car.Name}</h3>
          <p><strong>Type: </strong>${car.Type}</p>
          <p><strong>Horsepower: </strong>${car["Horsepower(HP)"]}HP</p>
          <p><strong>City MPG: </strong>${car["City Miles Per Gallon"]}</p>
          <p><strong>Highway MPG: </strong>${car["Highway Miles Per Gallon"]}</p>
          <p><strong>Retail Price: $</strong>${car["Retail Price"]}</p>
        `);
        })
    })

  }).catch(error => {
    console.error("Error loading car data:", error);
  });
}

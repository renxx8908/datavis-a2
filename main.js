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

    //Check Highway MPG range
    const highwayMPGs=data.map(car=>+car["Highway Miles Per Gallon"]);
    console.log("Minimum highway MPG:", d3.min(highwayMPGs));
    console.log("Maximum highway MPG:", d3.max(highwayMPGs));

    //Check Engine Size range
    const engineSizes=data.map(car=>+car["Engine Size (l)"]);
    console.log("Minimum engine size:", d3.min(engineSizes));
    console.log("Maximum engine size:", d3.max(engineSizes));

    //Check Cyl range
    const cyls=data.map(car=>+car["Cyl"]);
    console.log("Minimum cyl:", d3.min(cyls));
    console.log("Maximum cyl:", d3.max(cyls));

    //Check all car types
    const carTypes=[...new Set(data.map(car=>car.Type))];
    console.log("Car types:", carTypes);

    //Check price range
    const prices=data.map(car=>+car["Retail Price"]);
    console.log("Minimum price:", d3.min(prices));
    console.log("Maximum price", d3.max(prices));

    //Find cars with unusually City MPG & Highway MPG
    const suspiciousCars1=data.filter(car=>
      +car["City Miles Per Gallon"]>70
    );
    const suspiciousCars2=data.filter(car=>
      +car["Highway Miles Per Gallon"]<5
    );
    console.log("Cars with City MPG above 70:", suspiciousCars1);
    console.log("Cars with Highway MPG below 5:",suspiciousCars2);

    //Exclude invalid City MPG values
    const validCars1=data.filter(car=>
      +car["City Miles Per Gallon"]<=70
    );
    const validCars2=data.filter(validCars1=>
      +validCars1["Highway Miles Per Gallon"]>=5
    );

    
    //Create an SVG canvas for the scatterplot
    const svg=d3.select("#scatterplot-container")
      .append("svg")
      .attr("width", 750)
      .attr("height", 400);

    //Create a panel for car details
    const details=d3.select("#car-details")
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
    validCars2.forEach(car => {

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
          <p><strong>Engine Size:  </strong>${car["Engine Size (l)"]}L</p>
          <p><strong>Cylinder: </strong>${car["Cyl"]}</p>
          <p><strong>Horsepower: </strong>${car["Horsepower(HP)"]}HP</p>
          <p><strong>City MPG: </strong>${car["City Miles Per Gallon"]}</p>
          <p><strong>Highway MPG: </strong>${car["Highway Miles Per Gallon"]}</p>
          <p><strong>Retail Price: </strong>$${car["Retail Price"]}</p>
        `);
        drawStarPlot(car);
        })
    })

  }).catch(error => {
    console.error("Error loading car data:", error);
  });
}

function drawStarPlot(car){
  //Define six numerical attributes for the star plot
  const attributes=[
    {key:"Engine Size (l)", label:"Engine Size"},
    {key:"Cyl", label:"Cylinder"},
    {key:"Horsepower(HP)", label:"Horsepower"},
    {key:"City Miles Per Gallon", label:"City MPG"},
    {key:"Highway Miles Per Gallon", label:"Highway MPG"},
    {key:"Retail Price", label:"Retail Price"}
  ];

  //Define the minimum and maximum values for normalization
  const ranges={
    "Engine Size (l)":[0,6],
    "Cyl":[0,12],
    "Horsepower(HP)":[0,500],
    "City Miles Per Gallon":[0,70],
    "Highway Miles Per Gallon":[0,70],
    "Retail Price":[0,200000]
  };

  //Select the star plot container
  const container=d3.select("#starplot-container");

  //Clear the previous star plot
  container.selectAll("*").remove();

  
  //Define the size of the star plot
  const width=500;
  const height=450;
  const radius=150;

  //Calculate the center of the canvas
  const centerX=width/2;
  const centerY=height/2;

  //Calculate the normalized values and coorinates
  const angleStep=(2*Math.PI)/attributes.length;
  const points=attributes.map((attribute,index)=>{
    const value=Number(car[attribute.key]);
    const [min,max]=ranges[attribute.key];
    const normalized=Math.max(0,Math.min(1,(value-min)/(max-min)));
    const r=normalized*radius;
    const angle=index*angleStep-Math.PI/2;
    const x=centerX+r*Math.cos(angle);
    const y=centerY+r*Math.sin(angle);
    return{
      x:x,
      y:y,
      label:attribute.label,
      value:value
    };
  });

  //Create an SVG canvas
  container.append("h3")
    .text(car.Name);

  const starSvg=container.append("svg")
    .attr("width",width)
    .attr("height",height);

  //Draw background reference circles
  [0.25,0.5,0.75,1].forEach(level=>{
    starSvg.append("circle")
      .attr("cx",centerX)
      .attr("cy",centerY)
      .attr("r",radius*level)
      .attr("fill","none")
      .attr("stroke","#cccccc")
      .attr("stroke-dasharray","4,4");
  });

  //Draw six radial axes
  attributes.forEach((attribute,index)=>{
    //Calculate the angle of the current axis
    const angle=index*angleStep-Math.PI/2;

    //Calculate the end point of the axis
    const axisX=centerX+radius*Math.cos(angle);
    const axisY=centerY+radius*Math.sin(angle);

    //Draw a line from the center to the end point
    starSvg.append("line")
      .attr("x1",centerX)
      .attr("y1",centerY)
      .attr("x2",axisX)
      .attr("y2",axisY)
      .attr("stroke","#888888")
      .attr("Stroke-width",1);

    //Add attribute labels
    const labelX=centerX+(radius+40)*Math.cos(angle);
    const labelY=centerY+(radius+40)*Math.sin(angle);
    starSvg.append("text")
      .attr("x",labelX)
      .attr("y",labelY)
      .attr("text-anchor","middle")
      .attr("dominant-baseline","middle")
      .attr("font-size","15px")
      .attr("fill","#333333")
      .text(attribute.label);

    
    });
    //Create a line generator for the star plot
    const lineGenerator=d3.line()
      .x(d=>d.x)
      .y(d=>d.y)
      .curve(d3.curveLinearClosed);

    //Draw the star plot polygon
    starSvg.append("path")
      .datum(points)
      .attr("d",lineGenerator)
      .attr("fill","red")
      .attr("fill-opacity",0.2)
      .attr("stroke","steelbule")
      .attr("stroke-width",2);
    
    //Draw circles at the six data points
    starSvg.selectAll(".star-point")
      .data(points)
      .enter()
      .append("circle")
      .attr("class","star-point")
      .attr("cx",d=>d.x)
      .attr("cy",d=>d.y)
      .attr("r",4)
      .attr("fill","red")
      .attr("stroke","white")
      .attr("stroke-width",1);

    //Add value labels to the six points
    starSvg.selectAll(".star-value")
    .data(points)
    .enter()
    .append("text")
    .attr("class","star-value")
    .attr("x",d=>d.x)
    .attr("y",d=>d.y-10)
    .attr("text-anchor","middle")
    .attr("font-size","12px")
    .text(d=>{
      if(d.label==="Engine Size") return d.value+"L";
      if(d.label==="Cylinder") return d.value;
      if(d.label==="Horsepower") return d.value+"HP";
      if(d.label==="City MPG") return d.value+"MPG";
      if(d.label==="Highway MPG") return d.value+"MPG";
      if(d.label==="Retail Price") return "$"+d3.format(",")(d.value);
      return d.value;
    })
}
